#version 300 es
precision highp float;
uniform sampler2D field;
uniform sampler2D scene;
uniform float dark;
uniform vec4 hero;
in vec2 uv;
out vec4 color;

float distanceAt(vec2 p) {
  return (texture(field, p).r * 255. - 80.) / 6.;
}

vec3 lightAt(vec2 p) {
  vec3 light = textureLod(scene,p,1.3).rgb;
  return mix(light, sqrt(light), .16 + .74*dark);
}

void main() {
  vec2 px = 1./vec2(textureSize(field,0));
  float d = distanceAt(uv);
  float aa = max(1.05, length(vec2(dFdx(d),dFdy(d)))*.58);
  if (d < -12.) discard;
  float shadow = smoothstep(-10.,4.,distanceAt(uv-px*vec2(1.,4.)));
  // Integrate the slope over a disk to soften the saddles at crossings.
  vec2 slope = vec2(0.);
  float depth = 0.;
  for (int i=0; i<12; ++i) {
    float a = float(i)*.52359878;
    vec2 v = vec2(cos(a),sin(a));
    float h = distanceAt(uv+v*px*6.);
    slope += v*h/36.;
    depth += h/12.;
  }
  // Ease the shoulder into a flatter face at the centre of each stroke.
  float t = clamp(1.-depth/24.,0.,1.);
  vec2 xy = -slope*t*(.5+.5*t);
  vec3 n = normalize(vec3(xy,sqrt(max(.015,1.-dot(xy,xy)))));
  vec3 incident = vec3(0.,0.,-1.);
  vec3 ray = refract(incident,n,1./1.46);
  vec3 reflected = reflect(incident,n);
  vec2 pos = hero.xy + (uv+ray.xy*.12)*hero.zw;
  float wash = max(0.,1.-length(pos)/.72);
  vec3 base = mix(vec3(1.)-vec3(.06,.033,.007)*wash,
                  vec3(.043,.043,.051)+vec3(.037,.062,.104)*wash,dark);

  // Slightly separate RGB samples where the ray bends most.
  vec2 q = vec2(.10 + .8*uv.x, .025 + .75*uv.y - .08*uv.x);
  vec2 offset = ray.xy*.69;
  vec3 env = vec3(lightAt(q+offset*.98).r, lightAt(q+offset).g, lightAt(q+offset*1.02).b);
  env = mix(env,vec3(dot(env,vec3(.21,.72,.07))),.39);
  vec3 glass = mix(base,env,mix(.56,.42,dark)+.32*smoothstep(.0,.46,1.-n.z));
  vec3 sky = lightAt(q+reflected.xy*.43);
  float fresnel = .04+.64*pow(1.-n.z,5.);
  glass = mix(glass,sky,fresnel);

  // Two directional reflections and a broader soft source.
  vec3 sun = normalize(vec3(-.46,-.78,.48));
  float glint = pow(max(0.,dot(reflected,sun)),12.);
  float fill = pow(max(0.,dot(reflected,-sun)),9.);
  float facing = dot(n.xy,sun.xy);
  float skyLight = smoothstep(.04,.64,facing);
  float window = reflected.y+.52*reflected.x+.24*(uv.x-.5);
  float soft = exp(-10.*(window+.77)*(window+.77))*smoothstep(.0,.5,reflected.z);
  glass += vec3(.06,.034,.016) * (1.-skyLight) * smoothstep(.35,.85,env.r);
  glass += .13*skyLight + glint*.82 + fill*.40 + soft*.12;
  glass *= 1.-mix(.28,.09,dark)*smoothstep(.04,.6,-facing)*n.z;
  float focus = exp(-32.*(facing+.42)*(facing+.42));
  glass += focus*mix(.10,.26,dark)*smoothstep(.2,.9,env.b);
  // Refract the pen’s own contact shadow at tight turns and crossings.
  float projected = distanceAt(uv+px*(ray.xy*64.-vec2(3.,9.)));
  glass *= 1.-mix(.095,.035,dark)*smoothstep(-10.,16.,projected);
  float coverage = smoothstep(-aa,aa,d);
  float alpha = coverage+(1.-coverage)*shadow*.22;
  color = vec4(glass*coverage/max(alpha,.001),alpha);
}
