from ..utils import get_generation_presets


class PresetSettingsLoader:
    def __init__(self):
        pass

    @classmethod
    def INPUT_TYPES(cls):
        presets = get_generation_presets()
        preset_names = list(presets.keys()) if presets else ["No presets found"]
        return {
            "required": {
                "preset_name": (preset_names, {"default": preset_names[0]}),
            }
        }

    # Added the 6 new output sockets matching your requested data types
    RETURN_TYPES = (
        "INT",
        "INT",
        "FLOAT",
        "INT",
        "*",
        "*",
        "INT",
        "FLOAT",
        "FLOAT",
        "FLOAT",
        "*",
        "BOOLEAN",
    )
    RETURN_NAMES = (
        "width",
        "height",
        "cfg",
        "steps",
        "sampler_name",
        "scheduler",
        "hires_steps",
        "hires_cfg",
        "hires_denoise",
        "hires_upscale_by",
        "hires_model",
        "is_latent",
    )
    FUNCTION = "load_settings"
    CATEGORY = "Config Presets"

    def load_settings(self, preset_name):
        presets = get_generation_presets()

        # Safe default fallback structure
        p = presets.get(preset_name, {})

        return (
            int(p.get("width", 512)),
            int(p.get("height", 512)),
            float(p.get("cfg", 7.0)),
            int(p.get("steps", 20)),
            str(p.get("sampler_name", "euler")),
            str(p.get("scheduler", "normal")),
            # New Hi-Res Outputs
            int(p.get("hires_steps", 10)),
            float(p.get("hires_cfg", 7.0)),
            float(p.get("hires_denoise", 0.5)),
            float(p.get("hires_upscale_by", 2.0)),
            str(p.get("hires_model", "None")),
            bool(p.get("is_latent", True)),
        )
