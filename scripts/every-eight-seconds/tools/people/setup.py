import bpy,sys,os
r=bpy.ops.extensions.package_install_files(filepath=os.path.join(os.environ['E8'],'dl','mpfb.zip'),repo='user_default',enable_on_install=True)
print('INSTALL',r)
bpy.ops.wm.save_userpref()
from bl_ext.user_default.mpfb.services.locationservice import LocationService as L
print('DATA',L.get_user_data()); 
from bl_ext.user_default.mpfb.services import assetservice
print([x for x in dir(assetservice.AssetService) if not x.startswith('_')])
