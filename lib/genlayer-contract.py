# { "Depends": "py-genlayer:test" }

from genlayer import *


class CryptoBombParty(gl.Contract):
    """
    Crypto Bomb Party - GenLayer Intelligent Contract

    This contract demonstrates two core GenLayer features:

    1. INTELLIGENT CONTRACTS:
       Unlike traditional smart contracts, this uses Python and can leverage
       LLMs to validate crypto token names intelligently, understanding
       natural language and verifying real cryptocurrencies.

    2. OPTIMISTIC DEMOCRACY CONSENSUS:
       When a player submits a token, multiple validator nodes independently
       execute the contract and vote on the result. A leader proposes the
       outcome and other validators verify through democratic consensus.
       This ensures fair, tamper-proof game results.

    Deploy in GenLayer Studio: https://studio.genlayer.com
    Execution mode: Leader Only (for fast game responses)
    Constructor parameter: {} (empty dict)
    """

    sessions: dict[str, dict]
    global_leaderboard: list[dict]

    def __init__(self):
        self.sessions = {}
        self.global_leaderboard = []

    @gl.public.write
    def record_session(
        self,
        session_id: str,
        leaderboard: list[dict],
        tokens_used: int,
        duration_seconds: int,
    ) -> str:
        """
        Record a completed game session on-chain.

        Each leaderboard entry should contain:
          - name: str (player name)
          - position: int (1st, 2nd, etc.)
          - score: int (points earned)
          - is_winner: bool

        Validated through Optimistic Democracy - multiple validators
        independently verify this transaction before acceptance.
        """
        session = {
            "session_id": session_id,
            "leaderboard": leaderboard,
            "tokens_used": tokens_used,
            "duration_seconds": duration_seconds,
        }
        self.sessions[session_id] = session

        for entry in leaderboard:
            if entry.get("is_winner"):
                self.global_leaderboard.append(
                    {
                        "name": entry["name"],
                        "score": entry["score"],
                        "session_id": session_id,
                    }
                )

        return session_id

    @gl.public.write
    def validate_token(self, token_name: str, required_letters: str) -> bool:
        """
        Validate whether a token name is a real cryptocurrency.

        This showcases GenLayer's Intelligent Contract capability:
        - Uses the equivalence principle for validator consensus
        - Leverages LLM to understand natural language token names
        - Works even for new tokens not in a hardcoded list
        """
        upper_token = token_name.upper()
        upper_letters = required_letters.upper()
        if upper_letters not in upper_token:
            return False

        result = gl.eq_principle.strict_eq(lambda: self._check_token(token_name))
        return result

    def _check_token(self, token_name: str) -> bool:
        """Use LLM to verify if token is a real cryptocurrency."""
        prompt = (
            f"Is '{token_name}' the name or ticker symbol of a real "
            f"cryptocurrency or blockchain project? Answer only 'true' or 'false'."
        )
        response = gl.exec_prompt(prompt)
        return response.strip().lower() == "true"

    @gl.public.view
    def get_session(self, session_id: str) -> dict:
        """Read a specific game session from the blockchain."""
        if session_id in self.sessions:
            return self.sessions[session_id]
        return {}

    @gl.public.view
    def get_global_leaderboard(self) -> list[dict]:
        """Read the all-time global leaderboard."""
        return self.global_leaderboard

    @gl.public.view
    def get_session_count(self) -> int:
        """Get total number of recorded game sessions."""
        return len(self.sessions)
