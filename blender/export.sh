#!/bin/sh
# Rebuild sovereign/assets/sovereign.glb from the Blender script (needs: pip install bpy, npm i -g @gltf-transform/cli)
set -e
cd "$(dirname "$0")/.."
python3 blender/build_models.py /tmp/sov_raw.glb | grep EXPORTED
gltf-transform weld /tmp/sov_raw.glb /tmp/sov_w.glb >/dev/null
gltf-transform meshopt /tmp/sov_w.glb sovereign/assets/sovereign.glb --level medium | tail -1
