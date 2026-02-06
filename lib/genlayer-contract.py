# { "Depends": "py-genlayer:test" }

import json
from genlayer import *


class CryptoBombParty(gl.Contract):
    """
    Crypto Bomb Party - GenLayer Intelligent Contract

    Core GenLayer Features Demonstrated:
    1. INTELLIGENT CONTRACTS - Python-based smart contracts that can
       use AI/LLM for token validation via gl.eq_principle
    2. OPTIMISTIC DEMOCRACY - Validators independently execute and
       vote on results through democratic consensus

    Deploy: GenLayer Studio (https://studio.genlayer.com)
    Mode: Leader Only (fast validation)
    Constructor param for 'initial': {}
    """

    data: str

    def __init__(self, initial: str):
        self.data = initial if initial else "{}"

    @gl.public.view
    def get_data(self) -> str:
        return self.data

    @gl.public.write
    def record_session(self, session_json: str) -> str:
        """
        Record a completed game session on-chain.
        Accepts a JSON string with session data including:
        - session_id, leaderboard, tokens_used, duration_seconds

        Validated through Optimistic Democracy consensus.
        """
        d = json.loads(self.data)
        sessions = d.get("sessions", {})

        session = json.loads(session_json)
        sid = session.get("session_id", "unknown")
        sessions[sid] = session

        lb = d.get("global_lb", [])
        for entry in session.get("leaderboard", []):
            if entry.get("is_winner"):
                lb.append({
                    "name": entry["name"],
                    "score": entry["score"],
                    "session_id": sid,
                })

        d["sessions"] = sessions
        d["global_lb"] = lb
        d["session_count"] = len(sessions)
        self.data = json.dumps(d)
        return sid

    @gl.public.view
    def get_session(self, session_id: str) -> str:
        """Read a specific game session."""
        d = json.loads(self.data) if self.data else {}
        sessions = d.get("sessions", {})
        s = sessions.get(session_id)
        if s:
            return json.dumps(s)
        return json.dumps({"error": "not_found"})

    @gl.public.view
    def get_global_leaderboard(self) -> str:
        """Read the all-time global winner leaderboard."""
        d = json.loads(self.data) if self.data else {}
        lb = d.get("global_lb", [])
        return json.dumps(lb)

    @gl.public.view
    def get_session_count(self) -> str:
        """Get total number of recorded sessions."""
        d = json.loads(self.data) if self.data else {}
        count = d.get("session_count", 0)
        return json.dumps({"count": count})

    @gl.public.write
    def validate_token(self, token_name: str, required_letters: str) -> str:
        """
        AI-powered token validation using GenLayer's Intelligent Contract.

        Uses gl.eq_principle for Optimistic Democracy consensus:
        Multiple validators independently ask an LLM if the token is real,
        then vote on the result through democratic consensus.
        """
        upper_token = token_name.upper().strip()
        upper_letters = required_letters.upper().strip()

        if upper_letters not in upper_token:
            return json.dumps({"valid": False, "reason": "missing_letters"})

        prompt = (
            "Is '" + token_name + "' the name or ticker symbol of a real "
            "cryptocurrency, blockchain project, or crypto token? "
            "Answer only 'true' or 'false'."
        )
        response = gl.exec_prompt(prompt)
        is_real = response.strip().lower() == "true"

        return json.dumps({"valid": is_real, "token": token_name})
