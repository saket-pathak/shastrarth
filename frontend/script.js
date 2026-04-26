// script.js

function startDebate(){
    let topic = document.getElementById("topic").value;
    
    if(topic==""){
        alert("Enter topic first");
        return;
    }

    document.getElementById("debateResult").innerHTML =
    "<b>Topic:</b> " + topic + "<br><br>" +
    "<b>Pro Side:</b> AI can improve efficiency and knowledge access.<br><br>" +
    "<b>Opposition:</b> AI may reduce human jobs and critical thinking.<br><br>" +
    "<b>AI Judge:</b> Balanced debate. Depends on ethical use.";
}

function factCheck(){
    let claim = document.getElementById("claim").value;

    if(claim==""){
        alert("Enter claim");
        return;
    }

    document.getElementById("factResult").innerHTML =
    "<b>Claim:</b> " + claim + "<br><br>" +
    "<b>Status:</b> Under Verification...<br>" +
    "<b>Result:</b> Needs trusted sources.";
}
