"""Development-only reference inventory for current statin dose selector options.

The inventory is transcribed from the application's current selector and is
checked for implementation agreement; it is not a prescribing recommendation.
"""

_OPTIONS = {
    "atorvastatin": ("10 mg", "20 mg", "40 mg", "80 mg"),
    "rosuvastatin": ("5 mg", "10 mg", "20 mg", "40 mg"),
    "simvastatin": (
        "5 mg", "10 mg", "20 mg", "40 mg",
        "80 mg (long-term use only; not recommended for initiation)",
    ),
    "pravastatin": (
        "10 mg", "20 mg", "40 mg",
        "80 mg (outside ACE Supplement 1 listed dose range; verify)",
    ),
    "pitavastatin": ("1 mg", "2 mg", "4 mg"),
    "lovastatin": ("20 mg", "40 mg", "80 mg"),
}


def get_options(statin):
    """Return the selector options for a normalized statin name."""
    key = str(statin if statin is not None else "").strip().lower()
    return list(_OPTIONS.get(key, ()))
