"""Run with python -I -X utf8 tools/motion/bvh/test_import.py."""
from pathlib import Path
from tempfile import TemporaryDirectory
import importlib.util
import json
import re
import unittest

import numpy as np

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('bvh2stick', HERE / 'bvh2stick.py')
bvh = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bvh)


class MotionImport(unittest.TestCase):
    def test_up_axis(self):
        pos = {'Armature|mixamorig1_LeftFoot': np.array([[12., -31., 52.]])}
        canonical = bvh.canonical_joints(pos, 'Z')
        np.testing.assert_allclose(canonical['LeftFoot'], [[12., 52., 31.]])

    def test_namespace(self):
        source = HERE.parents[3] / 'tools/bvh/data/87_03.bvh'
        if not source.exists():
            self.skipTest('Cần bản BVH CMU 87_03 trong thư mục data')
        with TemporaryDirectory() as temp:
            rig = Path(temp)/'namespaced.bvh'
            rig.write_text(re.sub(r'\b(ROOT|JOINT)\s+(\w+)', r'\1 mixamorig:\2',
                                  source.read_text(encoding='utf8')), encoding='utf8')
            old = bvh.OUT_DIR
            self.addCleanup(setattr, bvh, 'OUT_DIR', old)
            bvh.OUT_DIR = temp
            for name, path in (('original',source),('renamed',rig)):
                bvh.convert(path, name, t0=.3, t1=2.07, intent='backflip')
            def read(name):
                return json.loads((Path(temp)/(name+'.json')).read_text(encoding='utf8'))
            a, b = read('original'), read('renamed')
            self.assertEqual(a['f'], b['f'])
            self.assertEqual(b['meta']['intent'], 'backflip')
            self.assertLess(b['meta']['takeoff'], b['meta']['land'])
            self.assertTrue(np.isfinite(b['f']).all())


if __name__ == '__main__':
    unittest.main()
