"""Keep working data outside the installed skill so upgrades preserve it."""
import json
import os
import re
import sys
import tempfile
from pathlib import Path


def output_path(*parts):
    configured = os.environ.get("TDX_STRATEGY_OUTPUT_DIR")
    if configured:
        root = Path(configured).expanduser()
    else:
        root = Path.home() / ".tdx-finance" / "tdx-yijinerb-daban"
    return root.joinpath(*parts)


def input_path(*parts):
    path = output_path(*parts)
    if not os.environ.get("TDX_STRATEGY_OUTPUT_DIR") and not path.exists():
        legacy = Path.cwd().joinpath(*parts)
        if legacy.exists():
            return legacy
    return path


def history_pools():
    """Merge previous and new pools by date, using the writable root first."""
    roots = [output_path("history")]
    if not os.environ.get("TDX_STRATEGY_OUTPUT_DIR"):
        roots.append(Path.cwd() / "history")
    pools = {}
    for root in roots:
        for path in root.glob("*/modeA-pool.json"):
            day = path.parent.name
            if re.fullmatch(r"[0-9]{8}", day) and path.is_file():
                pools.setdefault(day, path)
    return sorted(pools.items())


def regime_input_path(name):
    path = output_path(name)
    if os.environ.get("TDX_STRATEGY_OUTPUT_DIR") or path.is_file():
        return path
    if sys.platform == "win32":
        temp = os.environ.get("TEMP")
        if temp:
            legacy = Path(temp) / name
            if legacy.is_file():
                return legacy
    return path


def write_pool_json(path, pool):
    """Replace a complete pool snapshot without exposing a partially written JSON."""
    path.parent.mkdir(parents=True, exist_ok=True)
    pending = tempfile.NamedTemporaryFile(
        mode="w", encoding="utf-8", dir=path.parent,
        prefix=f".{path.name}.", suffix=".tmp", delete=False,
    )
    try:
        with pending:
            json.dump(pool, pending, ensure_ascii=False, indent=2)
        os.replace(pending.name, path)
    finally:
        Path(pending.name).unlink(missing_ok=True)
