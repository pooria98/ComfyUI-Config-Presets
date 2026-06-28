from .prompt_style_selector import PromptStyleSelector
from .preset_settings_loader import PresetSettingsLoader
from .preset_settings_saver import PresetSettingsSaver

NODE_CLASS_MAPPINGS = {
    "PromptStyleSelector": PromptStyleSelector,
    "PresetSettingsLoader": PresetSettingsLoader,
    "PresetSettingsSaver": PresetSettingsSaver,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "PromptStyleSelector": "Prompt Style Selector",
    "PresetSettingsLoader": "Preset Settings Loader",
    "PresetSettingsSaver": "Preset Settings Saver",
}
