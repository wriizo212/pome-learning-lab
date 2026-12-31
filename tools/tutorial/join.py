def join(names,label):
    """Many small copies become one mesh, so a frame starts sooner. The picture stays the same."""
    bpy.context.view_layer.update();L=[o for o in s.objects if o.type=='MESH' and names(o)];by={}
    for o in L: by.setdefault(o.data.materials[0].name if o.data.materials else '',[]).append(o)
    for mk,G in by.items():
        V=[];LV=[];LS=[];C=[];k=0;q=0;src={};hascol=all('Col' in o.data.color_attributes for o in G)
        for o in G:
            me=o.data
            if me.name not in src:
                v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);l=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',l);st=np.empty(len(me.polygons),np.int32);me.polygons.foreach_get('loop_start',st);c=None
                if hascol: c=np.empty(len(me.vertices)*4,np.float32);me.color_attributes['Col'].data.foreach_get('color',c)
                src[me.name]=(v.reshape(-1,3),l,st,c)
            v,l,st,c=src[me.name];m=np.array(o.matrix_world,np.float32);V.append(v@m[:3,:3].T+m[:3,3]);LV.append(l+k);LS.append(st+q);k+=len(v);q+=len(l)
            if hascol: C.append(c)
        me=bpy.data.meshes.new(label);v=np.concatenate(V);l=np.concatenate(LV);st=np.concatenate(LS);me.vertices.add(len(v));me.vertices.foreach_set('co',v.ravel());me.loops.add(len(l));me.loops.foreach_set('vertex_index',l);me.polygons.add(len(st));me.polygons.foreach_set('loop_start',st);me.polygons.foreach_set('use_smooth',np.ones(len(st),bool))
        if hascol: me.color_attributes.new('Col','FLOAT_COLOR','POINT').data.foreach_set('color',np.concatenate(C))
        me.materials.append(G[0].data.materials[0]);me.update();me.validate();col.objects.link(bpy.data.objects.new(label,me));print('OK join',label,len(G),len(st),flush=True)
        bpy.data.batch_remove(G)
join(lambda o:o.name.split('.')[0]=='t','lawn1');join(lambda o:o.name.split('.')[0] in('set_reed','set_st'),'bank1')
