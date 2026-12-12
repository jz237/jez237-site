/* pyre117: finer ship and robot meshes, made once when a mesh is loaded. Every triangle becomes level*level
 * triangles placed on a curved patch (point-normal triangles): surfaces that were faceted approximations of a
 * curve (hulls, domes, barrels, rings) become smooth, while hard edges and flat panels stay exactly as they were.
 * The curve follows "geometric" corner normals, the average of the neighbouring faces within 40 degrees of a
 * face, not the meshes' shading normals: those are often shared across sharp corners and baked into the normal
 * maps, and following them would round every corner into a blob. An edge stays straight on both sides when its
 * two faces meet at more than 40 degrees, when their corner normals differ, or when it borders only one face,
 * so neighbouring patches always meet without gaps. Shading normals, texture coordinates and the rest are
 * interpolated across each triangle as the GPU did before, so the textures and normal maps still fit. */
typedef struct {int stride,normal,encoded,oct,smooth;} at_format;
typedef struct {int a,b,uses,curved;float na[3],nb[3],fu[3];} at_edge;
static int at_meshes,at_input,at_output;
static void at_oct_decode(float u,float v,float *n){
    float x=u*2-1,y=v*2-1,z=1-fabsf(x)-fabsf(y);
    if(z<0){float ox=x;x=(1-fabsf(y))*(x>=0?1:-1);y=(1-fabsf(ox))*(y>=0?1:-1);}
    float l=sqrtf(x*x+y*y+z*z);if(l<1e-8f)l=1;n[0]=x/l;n[1]=y/l;n[2]=z/l;
}
static void at_oct_encode(const float *n,float *uv){
    float s=fabsf(n[0])+fabsf(n[1])+fabsf(n[2]);if(s<1e-8f)s=1;
    float x=n[0]/s,y=n[1]/s;
    if(n[2]<0){float ox=x;x=(1-fabsf(y))*(x>=0?1:-1);y=(1-fabsf(ox))*(y>=0?1:-1);}
    uv[0]=x*.5f+.5f;uv[1]=y*.5f+.5f;
}
static void at_unit(float *v){float l=sqrtf(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]);if(l>1e-12f){v[0]/=l;v[1]/=l;v[2]/=l;}}
static unsigned at_hash3(int x,int y,int z){unsigned h=(unsigned)x*73856093u^(unsigned)y*19349663u^(unsigned)z*83492791u;h^=h>>13;h*=0x5bd1e995u;return h^(h>>15);}
/* Returns a new triangle list (count*level*level vertices of f.stride floats) or NULL, leaving the input as it is. */
static float *astra_tessellate(const float *in,int count,at_format f,int level,float quantum,int *out_count){
    *out_count=0;int T=count/3;if(level<2||T<1||count%3)return NULL;
    const float crease=cosf(40.f*3.14159265f/180.f);
    int *pid=malloc(sizeof(int)*count);unsigned cap=1;while(cap<(unsigned)count*2)cap<<=1;
    int *slot=malloc(sizeof(int)*cap),*key=malloc(sizeof(int)*3*count),unique=0;
    float *fn=malloc(sizeof(float)*3*T),*fu=malloc(sizeof(float)*3*T),*gn=malloc(sizeof(float)*3*count);
    unsigned ecap=1;while(ecap<(unsigned)count*2)ecap<<=1;at_edge *edges=calloc(ecap,sizeof(at_edge));int *eslot=malloc(sizeof(int)*ecap),ecount=0;
    int *start=NULL,*inc=NULL;float *out=NULL;
    if(!pid||!slot||!key||!fn||!fu||!gn||!edges||!eslot)goto done;
    memset(slot,-1,sizeof(int)*cap);memset(eslot,-1,sizeof(int)*ecap);
    /* Weld corners that share a position. */
    for(int i=0;i<count;i++){
        const float *p=in+(size_t)i*f.stride;int q[3]={(int)lrintf(p[0]/quantum),(int)lrintf(p[1]/quantum),(int)lrintf(p[2]/quantum)};
        unsigned h=at_hash3(q[0],q[1],q[2])&(cap-1);
        while(slot[h]>=0){int k=slot[h];if(key[k*3]==q[0]&&key[k*3+1]==q[1]&&key[k*3+2]==q[2])break;h=(h+1)&(cap-1);}
        if(slot[h]<0){slot[h]=unique;key[unique*3]=q[0];key[unique*3+1]=q[1];key[unique*3+2]=q[2];unique++;}
        pid[i]=slot[h];
    }
    for(int t=0;t<T;t++){
        const float *a=in+(size_t)(t*3)*f.stride,*b=a+f.stride,*c=b+f.stride;
        float e1[3]={b[0]-a[0],b[1]-a[1],b[2]-a[2]},e2[3]={c[0]-a[0],c[1]-a[1],c[2]-a[2]};
        float *n=fn+t*3;n[0]=e1[1]*e2[2]-e1[2]*e2[1];n[1]=e1[2]*e2[0]-e1[0]*e2[2];n[2]=e1[0]*e2[1]-e1[1]*e2[0];
        memcpy(fu+t*3,n,sizeof(float)*3);at_unit(fu+t*3);
    }
    /* Faces around each position. */
    start=calloc(unique+1,sizeof(int));inc=malloc(sizeof(int)*count);if(!start||!inc)goto done;
    for(int i=0;i<count;i++)start[pid[i]+1]++;
    for(int u=0;u<unique;u++)start[u+1]+=start[u];
    {int *fill=malloc(sizeof(int)*unique);if(!fill)goto done;memcpy(fill,start,sizeof(int)*unique);for(int i=0;i<count;i++)inc[fill[pid[i]]++]=i/3;free(fill);}
    for(int i=0;i<count;i++){
        int t=i/3,p=pid[i];float s[3]={0,0,0};
        for(int k=start[p];k<start[p+1];k++){int o=inc[k];if(fu[o*3]*fu[t*3]+fu[o*3+1]*fu[t*3+1]+fu[o*3+2]*fu[t*3+2]<crease)continue;s[0]+=fn[o*3];s[1]+=fn[o*3+1];s[2]+=fn[o*3+2];}
        if(s[0]*s[0]+s[1]*s[1]+s[2]*s[2]<1e-20f)memcpy(s,fu+t*3,sizeof s);
        at_unit(s);memcpy(gn+i*3,s,sizeof s);
    }
    /* Which edges may curve. */
    for(int t=0;t<T;t++)for(int e=0;e<3;e++){
        int i=t*3+e,j=t*3+(e+1)%3,pa=pid[i],pb=pid[j];if(pa==pb)continue;
        int lo=pa<pb?i:j,hi=pa<pb?j:i,ka=pid[lo],kb=pid[hi];
        unsigned h=at_hash3(ka,kb,7)&(ecap-1);
        while(eslot[h]>=0){at_edge *x=&edges[eslot[h]];if(x->a==ka&&x->b==kb)break;h=(h+1)&(ecap-1);}
        if(eslot[h]<0){if(ecount>=(int)ecap)goto done;eslot[h]=ecount;at_edge *x=&edges[ecount++];x->a=ka;x->b=kb;x->uses=1;x->curved=1;memcpy(x->na,gn+lo*3,12);memcpy(x->nb,gn+hi*3,12);memcpy(x->fu,fu+t*3,12);}
        else{
            at_edge *x=&edges[eslot[h]];x->uses++;
            float da=x->na[0]*gn[lo*3]+x->na[1]*gn[lo*3+1]+x->na[2]*gn[lo*3+2],db=x->nb[0]*gn[hi*3]+x->nb[1]*gn[hi*3+1]+x->nb[2]*gn[hi*3+2];
            float df=x->fu[0]*fu[t*3]+x->fu[1]*fu[t*3+1]+x->fu[2]*fu[t*3+2];
            if(x->uses>2||da<.9995f||db<.9995f||fabsf(df)<crease)x->curved=0;
        }
    }
    int L=level,per=L*L;out=malloc(sizeof(float)*(size_t)T*per*3*f.stride);if(!out)goto done;
    float *w=out;int pts=(L+1)*(L+2)/2;float *grid=malloc(sizeof(float)*pts*f.stride);if(!grid){free(out);out=NULL;goto done;}
    for(int t=0;t<T;t++){
        const float *V[3]={in+(size_t)(t*3)*f.stride,in+(size_t)(t*3+1)*f.stride,in+(size_t)(t*3+2)*f.stride};
        float P[3][3],G[3][3],B[3][2][3];int curved[3];
        for(int k=0;k<3;k++){memcpy(P[k],V[k],12);memcpy(G[k],gn+(t*3+k)*3,12);}
        for(int e=0;e<3;e++){
            int i=t*3+e,j=t*3+(e+1)%3,pa=pid[i],pb=pid[j];curved[e]=0;if(pa==pb)continue;
            int ka=pa<pb?pa:pb,kb=pa<pb?pb:pa;unsigned h=at_hash3(ka,kb,7)&(ecap-1);
            while(eslot[h]>=0){at_edge *x=&edges[eslot[h]];if(x->a==ka&&x->b==kb){curved[e]=x->curved&&x->uses==2;break;}h=(h+1)&(ecap-1);}
        }
        /* Edge control points: B[e][0] near the edge's first corner, B[e][1] near its second. */
        for(int e=0;e<3;e++){int a=e,b=(e+1)%3;
            for(int s=0;s<2;s++){int from=s?b:a,to=s?a:b;float d[3]={P[to][0]-P[from][0],P[to][1]-P[from][1],P[to][2]-P[from][2]};
                float k=curved[e]?d[0]*G[from][0]+d[1]*G[from][1]+d[2]*G[from][2]:0;
                for(int c=0;c<3;c++)B[e][s][c]=(2*P[from][c]+P[to][c]-k*G[from][c])/3;}}
        float E[3],Vc[3],M[3];
        for(int c=0;c<3;c++){E[c]=(B[0][0][c]+B[0][1][c]+B[1][0][c]+B[1][1][c]+B[2][0][c]+B[2][1][c])/6;Vc[c]=(P[0][c]+P[1][c]+P[2][c])/3;M[c]=E[c]+(E[c]-Vc[c])*.5f;}
        int g=0;
        for(int a=0;a<=L;a++)for(int b=0;b<=L-a;b++,g++){
            float w1=(float)a/L,w2=(float)b/L,w0=1-w1-w2,*o=grid+g*f.stride;
            for(int c=0;c<f.stride;c++)o[c]=w0*V[0][c]+w1*V[1][c]+w2*V[2][c];
            /* Corners 0,1,2 with weights w0,w1,w2; edge 0 is 0-1, edge 1 is 1-2, edge 2 is 2-0. */
            for(int c=0;c<3;c++)o[c]=P[0][c]*w0*w0*w0+P[1][c]*w1*w1*w1+P[2][c]*w2*w2*w2
                +3*B[0][0][c]*w0*w0*w1+3*B[0][1][c]*w0*w1*w1+3*B[1][0][c]*w1*w1*w2+3*B[1][1][c]*w1*w2*w2
                +3*B[2][0][c]*w2*w2*w0+3*B[2][1][c]*w2*w0*w0+6*M[c]*w0*w1*w2;
            float n[3];
            /* A mesh without normal maps (smooth) is also shaded with the patch's own normals, so its curved parts look as
             * round as they now are; hard edges keep their sharp shading. */
            if(f.smooth){for(int c=0;c<3;c++)n[c]=w0*G[0][c]+w1*G[1][c]+w2*G[2][c];at_unit(n);for(int c=0;c<3;c++)o[f.normal+c]=f.encoded?n[c]*.5f+.5f:n[c];}
            else if(f.encoded){float m[3]={0,0,0};for(int k=0;k<3;k++){float vk[3]={V[k][f.normal]*2-1,V[k][f.normal+1]*2-1,V[k][f.normal+2]*2-1};float wk=k==0?w0:k==1?w1:w2;for(int c=0;c<3;c++)m[c]+=vk[c]*wk;}
                at_unit(m);for(int c=0;c<3;c++)o[f.normal+c]=m[c]*.5f+.5f;}
            else{for(int c=0;c<3;c++)n[c]=o[f.normal+c];at_unit(n);for(int c=0;c<3;c++)o[f.normal+c]=n[c];}
            if(f.oct>=0){float m[3]={0,0,0};for(int k=0;k<3;k++){float tk[3];at_oct_decode(V[k][f.oct],V[k][f.oct+1],tk);float wk=k==0?w0:k==1?w1:w2;for(int c=0;c<3;c++)m[c]+=tk[c]*wk;}
                at_unit(m);at_oct_encode(m,o+f.oct);}
        }
        #define AT_IDX(a,b) ((a)*(2*L+3-(a))/2+(b))
        for(int a=0;a<L;a++)for(int b=0;b<L-a;b++){
            int q[6]={AT_IDX(a,b),AT_IDX(a+1,b),AT_IDX(a,b+1),AT_IDX(a+1,b),AT_IDX(a+1,b+1),AT_IDX(a,b+1)};
            for(int k=0;k<3;k++){memcpy(w,grid+q[k]*f.stride,sizeof(float)*f.stride);w+=f.stride;}
            if(a+b<L-1)for(int k=3;k<6;k++){memcpy(w,grid+q[k]*f.stride,sizeof(float)*f.stride);w+=f.stride;}
        }
        #undef AT_IDX
    }
    free(grid);*out_count=(int)((w-out)/f.stride);at_meshes++;at_input+=T;at_output+=*out_count/3;
    EM_ASM(Module.meshDetail=({meshes:$0,triangles:$1,detailed:$2});,at_meshes,at_input,at_output);
done:
    free(pid);free(slot);free(key);free(fn);free(fu);free(gn);free(edges);free(eslot);free(start);free(inc);
    return out;
}
/* How finely to divide a mesh of this many triangles: finer for coarse meshes, untouched past 24000. */
static int astra_tessellation_level(int triangles){return triangles<4500?3:triangles<24000?2:1;}
