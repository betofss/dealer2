'use strict';
/* CATÁLOGO BASE
   Preços são valores de jogo (não são FIPE). Potências e fichas são aproximadas.
   tag: ''     = mercado comum
        'pop'  = popular (conta no evento de populares)
        'pass' = exige CarPass
        'frag' = montado com fragmentos (campo frag = quantidade)
   file = nome do arquivo na Wikimedia. O link de autor e licença é gerado a partir dele. */
const car = (id, brand, model, year, cv, body, price, file, tag = '', frag = 0) =>
  ({ id, brand, model, year, cv, body, price, file, tag, frag });

const BASE_CARS = [
  car('fiat147','Fiat','147',1983,55,'Hatch',18000,'Fiat_147_late.jpg','pop'),
  car('ka','Ford','Ka 1.3',1997,60,'Hatch',16000,'1997_Ford_Ka_1.3_Front.jpg','pop'),
  car('chevette','Chevrolet','Chevette',1980,68,'Sedã',24000,'ChevroletChevette.jpg','pop'),
  car('brasilia','Volkswagen','Brasília',1977,60,'Hatch',28000,'VW_Brasilia.jpg','pop'),
  car('golf','Volkswagen','Golf 1.4',2003,75,'Hatch',30000,'2003_Volkswagen_Golf_Match_-_1390cc_1.4_(75PS)_Petrol_-_Reflex_Silver_-_02-2025,_Front.jpg','pop'),
  car('uno','Fiat','Uno 1.4 Attractive',2011,88,'Hatch',32000,'2011_Fiat_Uno_1.4_Attractive.jpg','pop'),
  car('fusca','Volkswagen','Fusca',1966,46,'Sedã',35000,'VW_Käfer_Baujahr_1966.jpg','pop'),
  car('up','Volkswagen','up! 1.0',2013,60,'Hatch',36000,'2013_Volkswagen_Take_UP!_1.0.jpg','pop'),
  car('palio','Fiat','Palio 1.4 Attractive',2014,88,'Hatch',38000,'Fiat_Palio_1.4_Attractive_2014_(12280182114).jpg','pop'),
  car('a307','Audi','A3 1.6',2007,102,'Hatch',42000,'Audi A3 front 20070324.jpg'),
  car('c30','Volvo','C30 1.6',2010,100,'Hatch',45000,'Volvo_C30_1.6_front_20100918.jpg'),
  car('118i','BMW','118i',2008,136,'Hatch',50000,'BMW_E87_front_20080417.jpg'),
  car('kwid','Renault','Kwid Iconic',2023,66,'Hatch',51000,'2023_Renault_Kwid_Iconic_(Colombia)_front_view_01.png','pop'),
  car('mini','Mini','Cooper S Supercharged',2005,170,'Hatch',52000,'Mini Cooper S front.jpg'),
  car('b180','Mercedes-Benz','B180',2010,116,'Minivan',53000,'Mercedes B 180 NGT BlueEFFICIENCY (T245) Facelift front 20100605.jpg'),
  car('gol','Volkswagen','Gol 1.0',2023,84,'Hatch',55000,'Volkswagen_Gol_Highline_2023_(53708009248)_(cropped).jpg','pop'),
  car('320i','BMW','320i',2008,156,'Sedã',58000,'2005-2008_BMW_320i_(E90)_sedan_(2011-07-17)_01.jpg'),
  car('opala','Chevrolet','Opala De Luxo',1978,90,'Sedã',62000,'1978_Chevrolet_Opala_Deluxe_4dr.jpg'),
  car('civic','Honda','Civic 1.8',2013,140,'Sedã',64000,'2013_Honda_Civic_(FB2_MY13)_VTi-L_sedan_(2018-10-01)_01.jpg'),
  car('renegade','Jeep','Renegade 1.6 MultiJet',2014,120,'SUV',68000,'Jeep_Renegade_1.6_MultiJet_2WD_Longitude_–_Frontansicht,_9._November_2014,_Düsseldorf.jpg'),
  car('sandero','Dacia','Sandero III',2023,90,'Hatch',70000,'2023_Dacia_Sandero_III_DSC_6012.jpg'),
  car('ecosport','Ford','EcoSport ST-Line',2018,100,'SUV',72000,'2018_Ford_Ecosport_ST-Line_TDCi_1.5.jpg'),
  car('polo','Volkswagen','Polo 1.0 TSI',2019,95,'Hatch',74000,'VW_Polo_beats_(VI)_–_f_03032019.jpg'),
  car('v40','Volvo','V40 T4',2013,180,'Hatch',78000,'2nd generation Volvo V40 T4 front.jpg'),
  car('a317','Audi','A3 Sportback',2017,150,'Hatch',98000,'Audi A3 SportBack 2017 (front).jpg'),
  car('corolla','Toyota','Corolla 1.8',2016,144,'Sedã',82000,'2016_Toyota_Corolla_(ZRE172R)_Ascent_sedan_(2017-01-15)_01.jpg'),
  car('onix','Chevrolet','Onix RS Turbo',2022,116,'Hatch',85000,'2022_Chevrolet_Onix_RS_1.0_Turbo.jpg'),
  car('hb20','Hyundai','HB20 Comfort Plus',2025,80,'Hatch',84000,'Hyundai_HB20_Comfort_Plus_2025.jpg'),
  car('208','Peugeot','208 PureTech 130',2021,130,'Hatch',88000,'Peugeot_208_PureTech_130_EAT8_Allure_GT-Line_(II)_–_f_17102021.jpg'),
  car('toro','Fiat','Toro',2018,138,'Picape',90000,'Fiat_Toro_2018_in_Punta_del_Este_(front)_01.jpg'),
  car('strada','Fiat','Strada Volcano',2020,109,'Picape',92000,'Fiat_Strada_2020_Volcano_in_Montevideo_(front).jpg'),
  car('miata','Mazda','MX-5 Miata NA',1995,133,'Conversível',93000,'1995 Mazda MX-5 Miata in Classic Red, Front Left, 08-29-2022.jpg'),
  car('fit','Honda','Jazz (Fit) Hybrid',2020,109,'Hatch',95000,'Honda_Jazz_Hybrid_Executive_(IV)_–_f_18102020.jpg'),
  car('cla','Mercedes-Benz','CLA 200',2015,156,'Sedã',108000,'Mercedes-Benz CLA-Klasse Coupé (C117) CLA 200 (2015) (53327037365).jpg'),
  car('dolphin','BYD','Dolphin',2021,95,'Hatch',112000,'2021_BYD_Dolphin_EV_(front).jpg'),
  car('c3','Citroën','C3 Hybrid 110',2025,110,'Hatch',115000,'Citroën_C3_Hybrid_110_ë-DSC6_Max_(IV)_–_f_05042026.jpg'),
  car('city','Honda','City 1.5',2023,121,'Sedã',118000,'Honda_City_1.5_i-VTEC_V_(VIII,_Facelift)_–_f_22032025.jpg'),
  car('sp2','Volkswagen','SP2',1973,75,'Cupê',135000,'Volkswagen_SP2_June_2017_02.jpg'),
  car('tcross','Volkswagen','T-Cross',2025,116,'SUV',138000,'VW_T-Cross_Style_(Facelift)_–_f_22022025.jpg'),
  car('hrv','Honda','HR-V e:HEV',2023,131,'SUV',145000,'2023_Honda_HR-V_Advance_i-MMD_CVT_1.5.jpg'),
  car('hilux','Toyota','Hilux 2.4 4x4',2016,150,'Picape',155000,'2016_Toyota_HiLux_Invincible_D-4D_4WD_2.4_Front.jpg'),
  car('kicks','Nissan','Kicks SV',2025,143,'SUV',159000,'2025_Nissan_Kicks_SV_AWD_in_Deep_Blue_Pearl,_front_right,_2024-10-06.jpg'),
  car('a3','Audi','A3 Sedan',2021,150,'Sedã',175000,'Audi_A3_8Y_Sedan_IMG_5936.jpg'),
  car('giulia','Alfa Romeo','Giulia',2019,200,'Sedã',210000,'Alfa_952_26.06.19_JM_(1)_(cropped).jpg'),
  car('model3','Tesla','Model 3',2023,283,'Sedã',225000,'Tesla_Model_3_(2023)_Autofrühling_Ulm_IMG_9282.jpg'),
  car('ecompass','Jeep','Compass Elétrico',2025,213,'SUV',240000,'Jeep_Compass_e_(J4U)_IMG_6588.jpg'),
  car('ranger','Ford','Ranger Wildtrak',2023,205,'Picape',265000,'Ford_Ranger_(T6,_P703)_Wildtrak_IMG_7320.jpg'),
  car('camaro','Chevrolet','Camaro SS',2019,461,'Cupê',330000,'2019_Chevrolet_Camaro_2SS_6.2L_front_3.16.19.jpg'),
  car('supra','Toyota','GR Supra',2020,340,'Cupê',410000,'2020_Toyota_GR_Supra_(United_States).png'),
  car('x3','BMW','X3 20 xDrive',2025,208,'SUV',420000,'BMW_G45_20_IMG_3794.jpg'),
  car('gclass','Mercedes-Benz','G 350 BlueTEC',2013,211,'SUV',480000,'Mercedes-Benz_W463_G_350_BlueTEC_01_(cropped).jpg'),
  car('a6','Audi','A6 V6 TFSI',2025,367,'Sedã',520000,'Audi_A6_C9_IAA_2025_DSC_1920.jpg'),
  car('m2','BMW','M2',2023,460,'Cupê',590000,'BMW_G87_M2_1X7A1838.jpg'),
  car('gtr','Nissan','GT-R R35',2009,485,'Cupê',650000,'2009-2010_Nissan_GT-R_(R35)_coupe_01.jpg'),
  car('m3','BMW','M3 Competition',2021,510,'Sedã',690000,'BMW_M3_Competition_(G80)_IMG_4041.jpg'),
  car('cayenne','Porsche','Cayenne',2024,353,'SUV',760000,'Porsche_Cayenne_(III,_Facelift)_–_f_01012025.jpg'),
  car('911','Porsche','911 Carrera Cabriolet',2025,394,'Conversível',980000,'2025_Porsche_992_Carrera_convertible_DSC_7026.jpg'),

  car('mustang','Ford','Mustang GT',2024,493,'Cupê',549000,'Seventh_generation_2024_Ford_Mustang_(cropped).jpg','pass'),
  car('cayennet','Porsche','Cayenne Turbo S E-Hybrid Coupé',2020,680,'SUV',1100000,'Porsche Cayenne Turbo S E-Hybrid Coupé (51820404143).jpg','pass'),
  car('m5','BMW','M5',2024,727,'Sedã',1250000,'BMW_M5_(G90)_IMG_3266.jpg','pass'),
  car('r8','Audi','R8 V10 Plus',2018,610,'Cupê',1300000,'2018_Audi_R8_Coupe_V10_plus_Front.jpg','pass'),
  car('panamera','Porsche','Panamera Turbo E-Hybrid',2024,680,'Sedã',1650000,'Porsche_972_Turbo_E-Hybrid_IMG_0445.jpg','pass'),
  car('huracan','Lamborghini','Huracán LP 610-4',2017,610,'Cupê',2400000,'2017_Lamborghini_Huracan_LP610.jpg','pass'),
  car('488','Ferrari','488 Spider',2018,670,'Conversível',2900000,'2018_Ferrari_488_GTB_Spider_S-A_3.9_Front.jpg','pass'),
  car('aventador','Lamborghini','Aventador S',2018,740,'Cupê',4500000,'Lamborghini_Aventador_S_(44554).jpg','pass'),
  car('revuelto','Lamborghini','Revuelto',2024,1015,'Cupê',7900000,'Lamborghini_Revuelto_DSC_6985_(cropped).jpg','pass'),
  car('918','Porsche','918 Spyder',2015,887,'Conversível',12000000,'2015_Porsche_918_Spyder_Platinum_Silver_Metallic_SCD_24.jpg','pass'),
  car('p1','McLaren','P1',2014,916,'Cupê',14000000,'McLaren_P1.jpg','pass'),
  car('f40','Ferrari','F40',1989,478,'Cupê',18000000,'F40_Ferrari_20090509.jpg','pass'),
  car('enzo','Ferrari','Enzo',2003,660,'Cupê',22000000,'Orange_Enzo_Ferrari_(7191948164).jpg','pass'),
  car('f50','Ferrari','F50',1996,520,'Conversível',25000000,'1999_Ferrari_F50.jpg','pass'),
  car('chiron','Bugatti','Chiron',2017,1500,'Cupê',27000000,'Bugatti_Chiron_1.jpg','pass'),
  car('laferrari','Ferrari','LaFerrari',2014,963,'Cupê',28000000,'LaFerrari_in_Beverly_Hills_(14563979888).jpg','pass'),

  car('sp3','Ferrari','Daytona SP3',2022,840,'Conversível',20000000,'Ferrari_Daytona_SP3_front_side_at_CF_2022.jpg','frag',6),
  car('huayra','Pagani','Huayra',2019,730,'Cupê',24000000,'Pagani,_GIMS_2019,_Le_Grand-Saconnex_(GIMS0023).jpg','frag',10),
  car('amgone','Mercedes-AMG','One',2022,1063,'Cupê',26000000,'Mercedes-AMG_One_at_the_2022_Goodwood_Festival_of_Speed.jpg','frag',12),
  car('jesko','Koenigsegg','Jesko',2019,1600,'Cupê',30000000,'GIMS_2019,_Le_Grand-Saconnex_(GIMS0833).jpg','frag',14),
  car('valkyrie','Aston Martin','Valkyrie',2019,1155,'Cupê',32000000,'Aston_Martin_Valkyrie_Verification_Prototype_001_Genf_2019_1Y7A5569.jpg','frag',16),
  car('mistral','Bugatti','W16 Mistral',2024,1600,'Conversível',35000000,'Bugatti_Mistral_2.jpg','frag',18)
];

/* Ficha técnica: motor, cilindrada, cilindros, torque, câmbio, tração, combustível, peso, 0-100, velocidade máxima.
   '' = dado não informado (a tela simplesmente não mostra). */
const SPEC_LABELS = ['Motor','Cilindrada','Cilindros','Torque','Câmbio','Tração','Combustível','Peso','0-100 km/h','Velocidade máxima'];
const BASE_SPECS = {
  mustang:['V8 5.0 aspirado','5.038 cm³','8','','Automático de 10 marchas','Traseira','Gasolina','','','250 km/h'],
  cayennet:['V8 4.0 biturbo + elétrico','3.996 cm³','8','900 Nm','Tiptronic S de 8 marchas','Integral','Híbrido plug-in','','3,8 s','295 km/h'],
  m5:['V8 4.4 biturbo + elétrico','4.395 cm³','8','1.000 Nm','Automático de 8 marchas','Integral','Híbrido plug-in','2.435 kg','3,5 s','250 km/h (limitada)'],
  r8:['V10 5.2 aspirado','5.204 cm³','10','560 Nm','Dupla embreagem, 7 marchas','Integral','Gasolina','','3,2 s','330 km/h'],
  panamera:['V8 4.0 biturbo + elétrico','3.996 cm³','8','930 Nm','PDK de 8 marchas','Integral','Híbrido plug-in','','3,2 s','315 km/h'],
  huracan:['V10 5.2 aspirado','5.204 cm³','10','560 Nm','Dupla embreagem, 7 marchas','Integral','Gasolina','1.422 kg (seco)','3,2 s','325 km/h'],
  '488':['V8 3.9 biturbo','3.902 cm³','8','760 Nm','Dupla embreagem, 7 marchas','Traseira','Gasolina','1.420 kg (seco)','3,0 s','325 km/h'],
  aventador:['V12 6.5 aspirado','6.498 cm³','12','690 Nm','ISR de 7 marchas','Integral','Gasolina','1.575 kg (seco)','2,9 s','350 km/h'],
  revuelto:['V12 6.5 + 3 elétricos','6.498 cm³','12','','Dupla embreagem, 8 marchas','Integral','Híbrido plug-in','1.772 kg (seco)','2,5 s','350 km/h'],
  '918':['V8 4.6 + 2 elétricos','4.593 cm³','8','1.280 Nm','PDK de 7 marchas','Integral','Híbrido plug-in','1.634 kg','2,6 s','345 km/h'],
  p1:['V8 3.8 biturbo + elétrico','3.799 cm³','8','900 Nm','Dupla embreagem, 7 marchas','Traseira','Híbrido plug-in','','2,8 s','350 km/h'],
  f40:['V8 2.9 biturbo','2.936 cm³','8','577 Nm','Manual de 5 marchas','Traseira','Gasolina','','4,1 s','324 km/h'],
  enzo:['V12 6.0 aspirado','5.999 cm³','12','657 Nm','Automatizado de 6 marchas','Traseira','Gasolina','','3,6 s','350 km/h'],
  f50:['V12 4.7 aspirado','4.699 cm³','12','471 Nm','Manual de 6 marchas','Traseira','Gasolina','1.230 kg','3,8 s','325 km/h'],
  chiron:['W16 8.0 quadriturbo','7.993 cm³','16','1.600 Nm','Dupla embreagem, 7 marchas','Integral','Gasolina','1.995 kg','2,4 s','420 km/h (limitada)'],
  laferrari:['V12 6.3 + elétrico','6.262 cm³','12','900 Nm','Dupla embreagem, 7 marchas','Traseira','Híbrido','','2,9 s','350 km/h'],
  sp3:['V12 6.5 aspirado','6.496 cm³','12','697 Nm','Dupla embreagem, 7 marchas','Traseira','Gasolina','1.485 kg (seco)','2,85 s','340 km/h'],
  huayra:['V12 6.0 biturbo','5.980 cm³','12','1.000 Nm','Sequencial de 7 marchas','Traseira','Gasolina','1.350 kg (seco)','',''],
  amgone:['V6 1.6 turbo + 4 elétricos','1.599 cm³','6','','Automatizado de 7 marchas','Integral','Híbrido plug-in','1.695 kg','2,9 s','352 km/h'],
  jesko:['V8 5.1 biturbo','5.065 cm³','8','1.500 Nm','LST de 9 marchas','Traseira','Etanol E85 / gasolina','1.420 kg','',''],
  valkyrie:['V12 6.5 + elétrico','6.499 cm³','12','900 Nm','Sequencial de 7 marchas','Traseira','Híbrido','','',''],
  mistral:['W16 8.0 quadriturbo','7.993 cm³','16','1.600 Nm','Dupla embreagem, 7 marchas','Integral','Gasolina','','2,4 s','']
};

/* Regras da economia. Tudo aqui também pode ser mudado no painel administrativo. */
const BASE_CFG = {
  chanceBonus:0,      // pontos somados à chance de fechar
  riskMult:1,         // multiplicador do risco de calote
  specialRate:20,     // % de clientes especiais
  volatility:12,      // variação máxima do mercado, em %
  billsMult:1,        // multiplicador das contas
  dailyLimit:50,      // vendas por dia sem o Club
  collectionFrom:15000000 // acima disso o carro vai direto à coleção
};

// [nome, retrato 0-11]. Retratos: 0-3, 8 e 11 mulheres; os demais, homens.
const NAMES = [['Lorena Rodrigues',0],['Sophia Freitas',0],['Camila Prado',1],['Marina Lopes',1],['Bianca Teles',2],['Juliana Melo',2],
  ['Helena Costa',3],['Patrícia Moura',3],['Ronaldo Santana',4],['Rafael Nunes',4],['Diego Martins',5],['André Farias',5],
  ['Caio Ribeiro',6],['Bruno Tavares',6],['Otávio Reis',7],['Seu Geraldo',7],['Larissa Weber',8],['Renato Tanaka',9],['Fábio Couto',10],['Yasmin Alves',11]];

const PROFILES = [
  { likes:'economia', hint:'Faço conta de tudo: consumo, seguro e manutenção.' },
  { likes:'emocao', hint:'Quero sorrir toda vez que girar a chave.' },
  { likes:'historico', hint:'Já me enganaram uma vez. Quero saber a procedência.' }
];
const ARGUMENTS = {
  economia:['💰 Economia','Ele cabe no bolso: manutenção previsível e bom custo-benefício.'],
  emocao:['❤️ Emoção','Dá uma volta nele. Esse carro tem personalidade de verdade.'],
  historico:['📋 Histórico','Tenho laudo cautelar, manual e revisões para você conferir.']
};

const STAFF = [['Marcos Lima',5],['Renata Dias',1],['Aline Souza',2],['Paulo Tanaka',9]];

const TRACK = [
  [3,{pist:30},{pist:120}], [8,{cash:15000},{ipva:5}], [15,{box:1},{frags:2}],
  [25,{box:1},{pist:280}], [32,{cash:45000},{car:'cla',pist:450}],
  [40,{pist:65},{pist:320}], [55,{box:1},{frags:4}], [75,{cash:120000},{car:'a3',pist:500}]
];
const RARITIES = [['Comum',25000,60,'#a9b5b2'],['Rara',100000,138,'#ff9a45'],['Épica',220000,300,'#b46cff'],['Lendária',500000,700,'#ffd84a']];

const COMPS = {
  day:{ title:'Vendas do dia', text:'Quem vende mais até a meia-noite.', bots:[['NinaMotors',36],['TurboLéo',24],['Dudu V8',14]], prizes:[25000,15000,10000] },
  week:{ title:'Vendas da semana', text:'A disputa de segunda a domingo.', bots:[['Garagem Sul',150],['Rainha do Pátio',105],['Zeca Rodas',65]], prizes:[100000,60000,30000] },
  pop:{ title:'Vendas de populares', text:'Uno, Gol, Palio, Fusca e outros populares.', bots:[['Rei do Uno',60],['Lia Garage',40],['Tio do Gol',22]], prizes:[40000,25000,15000] }
};

// tipo: [texto, meta mínima, meta máxima, pistões]
const MISSIONS = {
  sell:['Venda {n} carros',4,8,60], buy:['Compre {n} carros',2,4,35], special:['Atenda {n} clientes especiais',1,2,70],
  chat:['Feche {n} vendas pelo Chat',1,3,60], prep:['Faça {n} serviços na oficina',2,4,40], pop:['Venda {n} populares',2,4,45]
};

const BILLS = [['💧','Água','Consumo e esgoto',120,8],['⚡','Luz','Iluminação e climatização',220,18],['🧹','Limpeza','Salão e áreas comuns',260,16],
  ['🧾','Impostos','Tributos da operação',350,45],['🏢','Manutenção do prédio','Reparos e conservação',210,10],['✨','Estética automotiva','Lavagem do estoque',0,35]];

const THEMES = {
  estudio:['Estúdio','linear-gradient(#e6e8e7,#bfc5c3)',false],
  boxe:['Boxe de pista','linear-gradient(120deg,#2a0c0c,#8a1f1f 60%,#222)',false],
  neon:['Neon','radial-gradient(circle at 50% 0,#7ff6ff,#17404d 35%,#07131a)',true],
  madeira:['Lounge','repeating-linear-gradient(90deg,#4b2c19 0 38px,#5d3822 38px 76px)',true]
};
