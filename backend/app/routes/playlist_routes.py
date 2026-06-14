from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app.utils.database import get_db
from app.models.playlist import Playlist, PlaylistItem
from pydantic import BaseModel
from typing import List

router = APIRouter(prefix="/playlists", tags=["Playlists"])

class PlaylistCreate(BaseModel):
    id: str
    name: str

class ToggleItemRequest(BaseModel):
    debate_id: int

@router.get("")
def get_user_playlists(request: Request, db: Session = Depends(get_db)):
    user = getattr(request.state, "user", None)
    user_id = user.get("user_id") if user else None
    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required")
        
    playlists = db.query(Playlist).filter(Playlist.user_id == user_id).all()
    
    # Ensure default watch-later exists
    watch_later = next((p for p in playlists if p.id == "watch-later"), None)
    if not watch_later:
        watch_later = Playlist(id="watch-later", user_id=user_id, name="Watch Later")
        db.add(watch_later)
        db.commit()
        db.refresh(watch_later)
        playlists.append(watch_later)
        
    result = []
    for p in playlists:
        items = db.query(PlaylistItem).filter(PlaylistItem.playlist_id == p.id).all()
        result.append({
            "id": p.id,
            "name": p.name,
            "debateIds": [item.debate_id for item in items]
        })
        
    return result

@router.post("")
def create_user_playlist(playlist_data: PlaylistCreate, request: Request, db: Session = Depends(get_db)):
    user = getattr(request.state, "user", None)
    user_id = user.get("user_id") if user else None
    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required")
        
    existing = db.query(Playlist).filter(Playlist.id == playlist_data.id, Playlist.user_id == user_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Playlist already exists")
        
    new_playlist = Playlist(
        id=playlist_data.id,
        user_id=user_id,
        name=playlist_data.name
    )
    db.add(new_playlist)
    db.commit()
    return {
        "id": new_playlist.id,
        "name": new_playlist.name,
        "debateIds": []
    }

@router.delete("/{playlist_id}")
def delete_user_playlist(playlist_id: str, request: Request, db: Session = Depends(get_db)):
    user = getattr(request.state, "user", None)
    user_id = user.get("user_id") if user else None
    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required")
        
    if playlist_id == "watch-later":
        raise HTTPException(status_code=400, detail="Cannot delete default Watch Later playlist")
        
    playlist = db.query(Playlist).filter(Playlist.id == playlist_id, Playlist.user_id == user_id).first()
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
        
    db.query(PlaylistItem).filter(PlaylistItem.playlist_id == playlist_id).delete()
    db.delete(playlist)
    db.commit()
    return {"message": "Playlist deleted successfully"}

@router.post("/{playlist_id}/toggle")
def toggle_playlist_item(playlist_id: str, toggle_data: ToggleItemRequest, request: Request, db: Session = Depends(get_db)):
    user = getattr(request.state, "user", None)
    user_id = user.get("user_id") if user else None
    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required")
        
    playlist = db.query(Playlist).filter(Playlist.id == playlist_id, Playlist.user_id == user_id).first()
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
        
    existing_item = db.query(PlaylistItem).filter(
        PlaylistItem.playlist_id == playlist_id,
        PlaylistItem.debate_id == toggle_data.debate_id
    ).first()
    
    if existing_item:
        db.delete(existing_item)
        action = "removed"
    else:
        new_item = PlaylistItem(playlist_id=playlist_id, debate_id=toggle_data.debate_id)
        db.add(new_item)
        action = "added"
        
    db.commit()
    
    items = db.query(PlaylistItem).filter(PlaylistItem.playlist_id == playlist_id).all()
    return {
        "id": playlist_id,
        "name": playlist.name,
        "debateIds": [item.debate_id for item in items],
        "action": action
    }
