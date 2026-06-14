from sqlalchemy import Column, Integer, String, ForeignKey
from app.utils.database import Base

class Playlist(Base):
    __tablename__ = "playlists"

    id = Column(String, primary_key=True, index=True)  # 'playlist-<timestamp>' or 'watch-later'
    user_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String)

class PlaylistItem(Base):
    __tablename__ = "playlist_items"

    id = Column(Integer, primary_key=True, index=True)
    playlist_id = Column(String, ForeignKey("playlists.id"))
    debate_id = Column(Integer, ForeignKey("debates.id"))
