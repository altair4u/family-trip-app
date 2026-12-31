import importlib.util
from pathlib import Path
import unittest
spec=importlib.util.spec_from_file_location('preview_server',Path(__file__).parents[1]/'server.py')
server=importlib.util.module_from_spec(spec)
spec.loader.exec_module(server)
class PrivateServerTest(unittest.TestCase):
 def test_public_loader_code_is_available(self):
  self.assertTrue(server.is_public('/private-trip.mjs?v=private-v1'))
 def test_private_source_and_progress_are_not_served(self):
  for path in ['/PRODUCTION_STATUS.md','/../family-trip-2027/data.mjs','/%2e%2e/family-trip-2027/data.mjs','/qa/private-trip.json','/.git/config','/private-trip.json']:
   with self.subTest(path=path): self.assertFalse(server.is_public(path))
if __name__=='__main__':unittest.main()
