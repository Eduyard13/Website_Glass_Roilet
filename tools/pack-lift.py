"""Pack denoised Blender frames as length-prefixed WebPs with independent random access."""
from pathlib import Path
import subprocess
with Path('engineering/anatomy/lift.bin').open('wb') as out:
    for frame in range(121):
        data = subprocess.check_output(['convert', f'move/d{frame:03d}.png', '-quality','88','webp:-'])
        out.write(len(data).to_bytes(4, 'little'))
        out.write(data)
