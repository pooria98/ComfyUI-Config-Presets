import hashlib
import os

from ..utils import (
    STYLES_DIR,
    apply_style_text,
    get_style_files,
    get_style_names,
    load_styles,
)


class PromptStyleSelector:

    @classmethod
    def INPUT_TYPES(cls):
        csv_files = get_style_files()
        first_csv = csv_files[0] if csv_files[0] != "none" else None
        style_names = get_style_names(first_csv) if first_csv else ["none"]

        return {
            "required": {
                "positive": ("STRING", {"multiline": True, "default": ""}),
                "negative": ("STRING", {"multiline": True, "default": ""}),
                "csv_file": (csv_files, {}),
                "style_name": (style_names, {}),
            }
        }

    RETURN_TYPES = ("STRING", "STRING")
    RETURN_NAMES = ("positive", "negative")
    FUNCTION = "apply"
    CATEGORY = "Config Presets"

    def apply(self, positive: str, negative: str, csv_file: str, style_name: str):
        if csv_file == "none" or style_name == "none":
            return (positive, negative)

        styles = load_styles(csv_file)
        if style_name not in styles:
            return (positive, negative)

        style = styles[style_name]
        pos_out = apply_style_text(positive, style["prompt"])
        neg_out = apply_style_text(negative, style["negative_prompt"])
        return (pos_out, neg_out)

    @classmethod
    def IS_CHANGED(cls, positive, negative, csv_file, style_name):
        """Re-execute if the CSV file itself has changed on disk."""
        if not csv_file or csv_file == "none":
            return ""
        csv_path = os.path.join(STYLES_DIR, csv_file)
        if not os.path.exists(csv_path):
            return ""
        with open(csv_path, "rb") as f:
            return hashlib.md5(f.read()).hexdigest()
