import comfy.samplers  # Taps into ComfyUI's native sampler/scheduler listings
import folder_paths  # Taps into ComfyUI's native model folder tracking
import os
import json

CONFIGS_DIR = os.path.join(os.path.dirname(__file__), "configs")
GEN_PRESETS_FILE = os.path.join(CONFIGS_DIR, "generation_presets.json")


class PresetSettingsSaver:
    def __init__(self):
        pass

    @classmethod
    def INPUT_TYPES(cls):
        # Dynamically scan ComfyUI's upscaler models folder
        upscale_models = folder_paths.get_filename_list("upscale_models")
        if not upscale_models:
            upscale_models = ["None found"]

        return {
            "required": {
                "preset_name": ("STRING", {"default": "my-generation-preset"}),
                "width": ("INT", {"default": 512, "min": 64, "max": 8192, "step": 8}),
                "height": ("INT", {"default": 512, "min": 64, "max": 8192, "step": 8}),
                "cfg": (
                    "FLOAT",
                    {"default": 7.0, "min": 0.0, "max": 100.0, "step": 0.1},
                ),
                "steps": ("INT", {"default": 20, "min": 1, "max": 10000, "step": 1}),
                "sampler_name": (
                    comfy.samplers.KSampler.SAMPLERS,
                    {"default": "euler"},
                ),
                "scheduler": (
                    comfy.samplers.KSampler.SCHEDULERS,
                    {"default": "normal"},
                ),
                # New Hi-Res Options
                "hires_steps": (
                    "INT",
                    {"default": 10, "min": 1, "max": 10000, "step": 1},
                ),
                "hires_cfg": (
                    "FLOAT",
                    {"default": 7.0, "min": 0.0, "max": 100.0, "step": 0.1},
                ),
                "hires_denoise": (
                    "FLOAT",
                    {"default": 0.5, "min": 0.0, "max": 1.0, "step": 0.01},
                ),
                "hires_upscale_by": (
                    "FLOAT",
                    {"default": 2.0, "min": 0.1, "max": 10.0, "step": 0.05},
                ),
                "hires_model": (upscale_models, {"default": upscale_models[0]}),
                "is_latent": ("BOOLEAN", {"default": True}),
            }
        }

    RETURN_TYPES = ()
    FUNCTION = "save_settings"
    CATEGORY = "Config Presets"
    OUTPUT_NODE = True

    def save_settings(
        self,
        preset_name,
        width,
        height,
        cfg,
        steps,
        sampler_name,
        scheduler,
        hires_steps,
        hires_cfg,
        hires_denoise,
        hires_upscale_by,
        hires_model,
        is_latent,
    ):
        existing_data = []
        if os.path.exists(GEN_PRESETS_FILE):
            try:
                with open(GEN_PRESETS_FILE, "r", encoding="utf-8") as f:
                    existing_data = json.load(f)
                    if not isinstance(existing_data, list):
                        existing_data = []
            except Exception:
                existing_data = []

        # Remove duplicate configurations if overwriting an existing name
        existing_data = [
            item for item in existing_data if item.get("name") != preset_name
        ]

        new_entry = {
            "name": preset_name,
            "width": width,
            "height": height,
            "cfg": cfg,
            "steps": steps,
            "sampler_name": sampler_name,
            "scheduler": scheduler,
            # Save the new properties to JSON
            "hires_steps": hires_steps,
            "hires_cfg": hires_cfg,
            "hires_denoise": hires_denoise,
            "hires_upscale_by": hires_upscale_by,
            "hires_model": hires_model,
            "is_latent": is_latent,
        }
        existing_data.append(new_entry)

        with open(GEN_PRESETS_FILE, "w", encoding="utf-8") as f:
            json.dump(existing_data, f, indent=2)

        print(f"🎉 Saved generation preset '{preset_name}' with Hi-Res profiles!")
        return {}
