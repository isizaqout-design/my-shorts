import numpy as np, glob, os
d={os.path.basename(p)[:-4]: np.fromfile(p,dtype=np.float32).reshape(-1,1,256) for p in glob.glob('voices/*.bin')}
np.savez('voices.npz',**d); print(list(d))
