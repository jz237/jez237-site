"""Casting & tailoring of fictional residents. No photographs or biometric fits."""
from tailor import *

def citizen(mf,years,mix,height,build,style,uniform,boots,hair,brow,iris,skin,**details):
 return dict(sex='male' if mf=='m' else 'female',age=years,blend=mix,height=height,mass=build,muscle=style,clothes=uniform,shoes=boots,hair=hair,brow=brow,eyes=iris,skin=skin,**details)
work='male_worksuit01'
flannel='male_casualsuit03'
coat='male_casualsuit05'
crew='male_casualsuit01'
suit='male_elegantsuit01'
wool='toigo_fisherman_sweater'
cap='jujube_newsboy_cap'
beard='wdg_scruffy_beard'
gloves='toigo_gloves_short'
# Each row defines a different resting posture, proportion and set of expression bases.
roles={
 'miles':citizen('m',.46,[.8,.16,.04],1.765,.17,.42,work,'shoes03','short04',8,'grey','middleage_caucasian_male',
  hat=cap,beard=beard,dye='ac8361',haircolor='452f26',coatcolor='637684',hero=True,
  shape={'head-rectangular':.53,'chin-width-incr':.23,'chin-cleft-incr':.39,'nose-curve-convex':.37,'nose-point-down':.17,
   'asym-brown-1-l':.24,'asym-mouth-2-r':.17,'asym-nose-2-l':.17,'mouth-scale-horiz-incr':.2}),
 'bea':citizen('f',.21,[.22,.66,.12],1.702,.12,.22,coat,'shoes03','afro01',4,'brown','young_african_female',
  safety=True,hero=True,gloves=gloves,leather='6a5242',coatcolor='367073',haircolor='261a16',
  shape={'head-oval':.28,'nose-base-up':.12,'asym-brown-1-l':.22,'mouth-lowerlip-volume-incr':.17,'chin-height-decr':.14,'mouth-angles-up':.1}),
 'clay':citizen('m',.13,[.19,.73,.08],1.79,-.15,.37,wool,'shoes01','short01',9,'brown','young_african_male',
  hat=cap,dye='625242',hero=True,haircolor='271915',coatcolor='59635c',
  shape={'head-square':.33,'chin-prominent-incr':.25,'mouth-scale-horiz-incr':.22,'asym-mouth-1-r':.18,'asym-cheek-2-l':.1,'nose-scale-depth-incr':.21}),
 'iris':citizen('f',.32,[.22,.14,.64],1.645,.03,.21,crew,'shoes02','ponytail01',2,'brown','middleage_asian_female',
  hero=True,haircolor='271818',coatcolor='426472',
  shape={'head-diamond':.25,'mouth-angles-up':.16,'asym-brown-2-l':.23,'nose-curve-concave':.11,'chin-width-decr':.11}),
 'vic':citizen('m',.32,[.7,.23,.07],1.813,.3,.34,flannel,'shoes02','short04',10,'brownlight','middleage_caucasian_male',
  beard=beard,hero=True,haircolor='53372c',coatcolor='355573',
  shape={'head-triangular':.52,'mouth-upperlip-height-incr':.2,'asym-brown-1-r':.23,'nose-hump-incr':.21,'chin-width-incr':.19,'head-fat-incr':.12}),
 'runner':citizen('f',.13,[.51,.34,.15],1.724,-.09,.38,crew,'shoes06','ponytail01',11,'green','young_caucasian_female',
  bike=True,hero=True,haircolor='492c22',gloves=gloves,leather='342e32',coatcolor='304943',
  shape={'head-round':.23,'asym-eye-5-l':.13,'chin-height-incr':.16,'nose-point-up':.13,'mouth-scale-horiz-incr':.3}),
 'artie':citizen('m',.59,[.41,.08,.51],1.706,.18,.16,flannel,'shoes04','short02',10,'brown','middleage_asian_male',
  hat=cap,haircolor='52423b',dye='635442',coatcolor='868278',
  shape={'head-rectangular':.4,'nose-greek-incr':.12,'mouth-laugh-lines-in':.35,'chin-width-incr':.14,'asym-nose-4-l':.24}),
 'ben':citizen('m',.23,[.67,.11,.22],1.765,-.06,.45,work,'shoes03','short02',1,'bluegreen','young_caucasian_male',
  haircolor='713c24',coatcolor='555861',shape={'nose-point-up':.19,'asym-cheek-2-l':.12,'head-square':.15}),
 'otto':citizen('m',.74,[.72,.2,.08],1.703,.28,.13,flannel,'shoes04','short02',12,'bluegreen','old_caucasian_male',
  moustache=True,haircolor='9f9286',coatcolor='ebdaba',shape={'asym-jaw-1-r':.17,'head-round':.3,'nose-flaring-incr':.2,'nose-point-down':.32}),
 'ruth':citizen('f',.69,[.75,.15,.1],1.664,.08,.1,wool,'shoes01','ponytail01',7,'blue','old_caucasian_female',
  haircolor='aaa194',coatcolor='7f3931',shape={'head-oval':.4,'mouth-laugh-lines-in':.37,'nose-greek-incr':.2,'asym-brown-1-r':.14}),
 'jack':citizen('m',.52,[.89,.08,.03],1.808,.33,.33,suit,'shoes04','short01',8,'green','middleage_caucasian_male',
  hat='fedora01',beard=beard,dye='686158',haircolor='624237',coatcolor='594e41',shape={'head-square':.56,'nose-curve-convex':.38,'asym-eye-1-r':.11,'chin-cleft-incr':.34}),
 'dara':citizen('f',.25,[.21,.77,.02],1.713,.18,.17,flannel,'shoes04','afro01',3,'brown','middleage_african_female',
  haircolor='271b1b',coatcolor='964836',shape={'nose-curve-concave':.17,'mouth-angles-up':.16,'asym-eye-2-l':.1,'head-round':.31}),
 'may':citizen('f',.23,[.11,.06,.83],1.605,-.07,.22,coat,'shoes02','bob01',11,'brown','young_asian_female',
  haircolor='322322',coatcolor='a98047',shape={'chin-width-incr':.21,'nose-base-down':.11,'head-round':.19,'asym-mouth-2-l':.17}),
 'finn':citizen('m',.4,[.08,.31,.61],1.747,.15,.28,crew,'shoes03','short04',9,'brownlight','middleage_asian_male',
  safety=True,gloves=gloves,leather='625241',haircolor='2a1813',coatcolor='3f5c67',
  shape={'nose-width2-incr':.28,'asym-mouth-2-l':.22,'head-rectangular':.3}),
 'wes':citizen('m',.63,[.12,.84,.04],1.837,.1,.43,coat,'shoes01','short01',8,'brown','old_african_male',
  haircolor='615049',coatcolor='654d3a',beard=beard,shape={'head-triangular':.14,'chin-width-incr':.21,'asym-brown-2-r':.23,'nose-curve-convex':.17}),
 'nick':citizen('m',.2,[.64,.24,.12],1.781,-.17,.21,crew,'shoes05','short02',9,'bluegreen','young_caucasian_male',
  haircolor='654229',coatcolor='46634b',shape={'head-oval':.26,'nose-width1-decr':.12,'asym-mouth-1-r':.22,'chin-cleft-incr':.33}),
 'sol':citizen('m',.52,[.16,.78,.06],1.725,.16,.2,flannel,'shoes04','short04',10,'brown','old_african_male',
  hat=cap,dye='344354',haircolor='362a24',coatcolor='315070',shape={'head-oval':.31,'nose-volume-incr':.21,'asym-brown-1-l':.14,'chin-height-incr':.22}),
 'cora':citizen('f',.59,[.57,.18,.25],1.632,-.16,.14,wool,'shoes01','bob02',11,'brown','old_caucasian_female',
  haircolor='725749',coatcolor='83775e',shape={'head-round':.28,'chin-cleft-incr':.13,'asym-nose-2-r':.11,'mouth-angles-up':.16}),
 'roland':citizen('m',.22,[.84,.11,.05],1.828,.18,.15,coat,'shoes03','short01',8,'grey','young_caucasian_male',
  haircolor='3a2922',coatcolor='484942',shape={'nose-greek-incr':.22,'chin-width-incr':.31,'asym-mouth-1-l':.21,'head-square':.39}),
 'nita':citizen('f',.39,[.32,.59,.09],1.663,-.06,.26,flannel,'shoes04','ponytail01',3,'brown','middleage_african_female',
  haircolor='3a211e',coatcolor='b37f3c',shape={'head-invertedtriangular':.27,'asym-cheek-1-l':.13,'nose-point-up':.33,'chin-width-decr':.13}),
 'yan':citizen('m',.59,[.09,.07,.84],1.715,.3,.22,wool,'shoes02','short02',9,'brownlight','middleage_asian_male',
  haircolor='302727',coatcolor='334350',shape={'head-round':.31,'mouth-scale-horiz-incr':.12,'asym-brown-1-r':.13,'nose-curve-convex':.19})
}
