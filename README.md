# ComfyUI Config Presets

Custom nodes for ComfyUI that allow saving and using presets for different models. This is similar to [Config Presets](https://github.com/Zyin055/Config-Presets) extention and prompot styles in A1111/Forge.

## Installation

### ComfyUI Manager

Install using comfyui manager.

### Manual

Clone this repo in `custom_nodes` folder.

```bash
git clone https://github.com/pooria98/ComfyUI-Config-Presets.git
```

Install requirements (comfyui portable).

```bash
.\python_embeded\python.exe -m pip install -r "ComfyUI\custom_nodes\ComfyUI-style-selector\requirements.txt"
```

## Nodes

### Preset Settings Loader:

- Allows selecting generation presets for resolution, steps, cfg, ... similar to [Config Presets](https://github.com/Zyin055/Config-Presets) in A1111/Forge.

### Preset Settings Saver:

- Allows saving generation presets to the json file directly from comfyui.
- Preset Saver must be used standalone. just set the values and click on the blue "execute" button. You must refresh the page to see the new presets in the loader node.
- You can manually edit the preset json file in `\ComfyUI\custom_nodes\ComfyUI-Config-Presets\configs` folder to edit or remove presets.

### Prompt Style Selector:

- Allows adding predefined text styles to your prompt from a `csv` or `xlsx` file. It acts similar to prompt styles feature in A1111/Forge.
- manually create the styles and put them in `\ComfyUI\custom_nodes\ComfyUI-Config-Presets\styles` folder.
- the `{prompt}` keyword in styles will be replaced with your input prompt when using the node.
