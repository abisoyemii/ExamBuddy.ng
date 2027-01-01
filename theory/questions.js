// ExamBuddy theory questions and model answers, written for ExamBuddy.
// Each point: [model sentence, idea 1, idea 2, ...]. Every idea must appear in one sentence of the
// student's answer; "a|b|c" lists the different words that count for that idea.
const T = (year, q, need, points, tip) => ({ year, q, need, points, tip });
const THEORY_DATA = {
Biology: [
 T(2018,'Define a gene, a hybrid and a trait.',3,[
  ['A gene is a unit of heredity on a chromosome that controls a character.','gene','heredit|inherit|dna|chromosome|control'],
  ['A hybrid is the offspring of parents that differ in one or more characters.','hybrid','cross|offspring|parent','differ|unlike|two|contrast'],
  ['A trait is a feature or character of an organism that can be inherited.','trait','character|feature|quality|attribute']]),
 T(2017,'Give two ways viruses are like living things and two ways they are like non-living things.',4,[
  ['Like living things, viruses reproduce (inside a host cell).','reproduc|multipl|replicat'],
  ['Like living things, they contain genetic material (DNA or RNA).','dna|rna|genetic|nucleic'],
  ['Like living things, they can change or mutate.','mutat|change|adapt|evolv'],
  ['Like non-living things, they can be crystallised.','crystal'],
  ['Like non-living things, they cannot live or reproduce outside a host.','outside|without','host|cell'],
  ['Like non-living things, they have no cell structure.','no|not|lack|without|acellular','cell|cytoplasm|organelle|nucleus'],
  ['Like non-living things, they do not respire, feed or grow on their own.','not|no|lack','respir|feed|grow|excret|metabol']]),
 T(2015,'State four ways a leaf is adapted for photosynthesis.',4,[
  ['It is broad and flat, giving a large surface area to trap light.','broad|flat|large surface|wide'],
  ['It is thin, so gases and light reach the cells quickly.','thin'],
  ['It has stomata that let carbon dioxide in.','stoma|pore'],
  ['Palisade cells near the top contain many chloroplasts.','chloroplast|chlorophyll|palisade'],
  ['Veins carry water to the leaf and food away from it.','vein|xylem|phloem|vascular'],
  ['Air spaces in the spongy layer help gases move.','air space|spongy|intercellular']]),
 T(2016,'List, in order, the main parts of the human alimentary canal.',5,[
  ['Mouth','mouth|buccal'],['Oesophagus (gullet)','oesophag|esophag|gullet'],['Stomach','stomach'],
  ['Small intestine (duodenum and ileum)','small intestine|duodenum|ileum'],['Large intestine (colon)','large intestine|colon'],['Rectum and anus','rectum|anus']]),
 T(2016,'State three differences between a plant cell and an animal cell.',3,[
  ['A plant cell has a cellulose cell wall; an animal cell does not.','cell wall|cellulose'],
  ['A plant cell may contain chloroplasts; an animal cell does not.','chloroplast|chlorophyll'],
  ['A plant cell has a large central vacuole; animal vacuoles are small or absent.','vacuole'],
  ['An animal cell has centrioles, which higher plant cells lack.','centriole|centrosome'],
  ['A plant cell stores starch; an animal cell stores glycogen.','starch|glycogen'],
  ['A plant cell has a fairly regular shape; an animal cell shape is irregular.','shape|regular|irregular']]),
],
Economics: [
 T(2020,'State the law of diminishing returns.',1,[
  ['As more units of a variable factor are added to a fixed factor, the extra (marginal) output will eventually fall.','variable|more|additional|increas|extra unit','fixed|constant','marginal|return|output|product','fall|decreas|diminish|declin|reduc|less|smaller']]),
 T(2017,'The price of a fan rises from N10,000 to N12,000 and weekly sales fall from 50 to 30. Calculate the price elasticity of demand and say what kind it is.',3,[
  ['Percentage change in quantity demanded is 40%.','40'],['Percentage change in price is 20%.','20'],
  ['Elasticity = 40 / 20 = 2.','2'],['Demand is elastic because the value is greater than 1.','elastic']],'Show each step on its own line.'),
 T(2023,'A firm has total cost C = 50 + 3q. Find the fixed cost, the total cost at 20 units and the average cost at 20 units.',3,[
  ['Fixed cost is 50.','50'],['Total cost at 20 units is 110.','110'],['Average cost at 20 units is 5.5.','5\\.5|5 5/10|5 1/2']]),
 T(2020,'Good A and good B are substitutes. What happens to the demand, price and quantity of good A when good B becomes dearer?',3,[
  ['Demand for A increases (the demand curve shifts to the right).','demand','increas|rise|go up|goes up|higher|right|more'],
  ['The equilibrium price of A rises.','price','increas|rise|go up|goes up|higher'],
  ['The equilibrium quantity of A rises.','quantity|amount','increas|rise|go up|goes up|higher|more']]),
 T(2016,'State the law of diminishing marginal utility.',1,[
  ['As a person consumes more units of a commodity, the extra satisfaction from each additional unit falls.','consum|use|take|eat|unit|more','satisfaction|utility','fall|decreas|diminish|declin|reduc|less|lower']]),
],
Government: [
 T(2020,'Outline five ways of measuring public opinion.',5,[
  ['Opinion polls or surveys','poll|survey|questionnaire'],['Elections','election|vot'],['Referendum or plebiscite','referend|plebiscite'],
  ['The mass media (newspapers, radio, television, social media)','media|newspaper|radio|television'],['Interviews','interview'],
  ['Public demonstrations and protests','protest|demonstrat|rall|strike'],['Lobbying and petitions from pressure groups','petition|lobby|pressure group'],['Public hearings and town hall meetings','hearing|town hall|meeting']]),
 T(2022,'Give five ways an electoral body can make an election fair.',5,[
  ['Register eligible voters correctly and keep an accurate voters register.','regist'],
  ['Stay independent and treat all parties equally.','independen|neutral|impartial|equal|unbias|bias'],
  ['Draw fair constituency boundaries.','constituen|boundar|delimit'],
  ['Provide enough materials on time.','material|ballot|logistic|on time|early'],
  ['Recruit and train honest officials.','train|official|staff'],
  ['Provide security at polling units.','secur|police|violence'],
  ['Count votes openly and announce results promptly.','count|result|collat|transparen'],
  ['Educate voters.','educat|enlighten|sensiti'],
  ['Punish electoral offences.','punish|sanction|prosecut|offen|rigg']]),
 T(2021,'Give four reasons why the judiciary should be independent.',4,[
  ['To ensure fair and impartial judgment.','fair|impartial|unbias|bias|justice'],
  ['To protect the rights of citizens.','right|libert|freedom'],
  ['To uphold the rule of law.','rule of law'],
  ['To check the abuse of power by the executive and legislature.','check|abuse|excess|control'],
  ['To protect and interpret the constitution.','constitution|interpret'],
  ['To remove fear, pressure or interference from judges.','fear|pressure|interfer|intimidat|influence'],
  ['To build public confidence in the courts.','confidence|trust']]),
 T(2020,'State five features of a federal system of government.',5,[
  ['Power is shared between the central and state governments.','shar|divi','power|function|authority'],
  ['A written constitution.','written'],['A rigid constitution that is hard to amend.','rigid|amend'],
  ['The constitution is supreme.','suprem'],['A court settles disputes between the tiers.','court|judiciar'],
  ['A two chamber (bicameral) legislature.','bicameral|two chamber|two house|upper house|senate'],
  ['Each level has its own sources of revenue.','revenue|finance|tax|income|fund']]),
 T(2023,'Give four reasons a country needs local government.',4,[
  ['It brings government closer to the people.','close|near|grassroot|grass root'],
  ['It provides local services such as roads, markets and refuse disposal.','service|road|market|water|refuse|amenit'],
  ['It lets people take part in government.','participat|take part|involve'],
  ['It trains future leaders.','train|leader'],
  ['It reduces the work of the central government.','burden|workload|reduc|relie|decongest'],
  ['It develops rural areas.','develop|rural'],
  ['It helps keep law and order and passes local views upward.','order|security|communicat|opinion|feedback']]),
],
'Agricultural Science': [
 T(2021,'State four advantages of organic manure over inorganic fertiliser.',4,[
  ['It improves soil structure.','structure|crumb|texture'],['It increases the water holding capacity of the soil.','water','hold|retain|retention|keep|conserv'],
  ['It adds humus and feeds soil organisms.','humus|organism|microb|earthworm|bacteria'],
  ['It releases nutrients slowly and lasts longer.','slow|long|gradual|last'],['It is cheap and available on the farm.','cheap|afford|available|less cost|low cost'],
  ['It does not easily make the soil acidic or pollute water.','acid|pollut|environment']]),
 T(2018,'State four functions of soil water to crops.',4,[
  ['It is needed for germination.','germinat'],['It dissolves mineral nutrients so roots can absorb them.','dissol|nutrient|mineral|solvent|absor'],
  ['It is a raw material for photosynthesis.','photosynth'],['It keeps cells turgid and prevents wilting.','turgid|turgor|wilt|firm'],
  ['It cools the plant through transpiration.','cool|transpir|temperature'],['It transports food and materials.','transport|translocat|carry']]),
 T(2022,'Explain mixed cropping, mixed farming and crop rotation.',3,[
  ['Mixed cropping is growing two or more crops on the same land at the same time.','mixed cropping','two|more|different','same time|together|same land|same piece|same plot'],
  ['Mixed farming is growing crops and rearing animals on the same farm.','mixed farming','crop|plant','animal|livestock|rear'],
  ['Crop rotation is growing different crops on the same land in an ordered sequence over seasons.','rotation','season|sequence|order|turn|year|succession|successive|after']],'Start each sentence with the term you are explaining.'),
 T(2016,'Give four reasons for parboiling rice before milling.',4,[
  ['It reduces breakage of grains during milling.','break'],['It makes the husk easier to remove.','husk|dehusk|hull'],
  ['It keeps more nutrients, especially B vitamins.','nutrient|vitamin|nutrition'],['It improves storage by killing pests and germs.','stor|pest|insect|microb|germ|shelf|preserv'],
  ['It improves cooking quality.','cook|sticky|stick']]),
],
Chemistry: [
 T(2020,'Define a mole.',1,[['A mole is the amount of substance that contains as many particles as there are atoms in 12 g of carbon 12 (about 6.02 x 10^23).','amount|quantity|number','particle|atom|molecule|entit|ion','12 g|12g|carbon 12|carbon12|avogadro|6\\.0']]),
 T(2017,'An element has 75% atoms of mass number 35 and 25% of mass number 37. Name this occurrence and calculate the relative atomic mass.',2,[
  ['It is called isotopy.','isotop'],['Relative atomic mass = (75 x 35 + 25 x 37) / 100 = 35.5.','35\\.5']]),
 T(2022,'Define first ionisation energy.',1,[['It is the energy needed to remove one electron from each atom in one mole of gaseous atoms to form one mole of unipositive ions.','energy','remov|lose|knock','electron','gas']]),
 T(2023,'State two assumptions of the kinetic theory that real gases do not obey.',2,[
  ['The volume of the gas molecules is negligible.','volume|size','negligible|no |zero|small|ignor'],
  ['There are no forces of attraction between the molecules.','attract|force|intermolecular'],
  ['Collisions are perfectly elastic.','elastic']]),
 T(2022,'Give the conditions used in the Haber process and say how higher pressure affects the rate.',3,[
  ['An iron catalyst is used.','iron'],['A temperature of about 450 degrees Celsius.','450|400|500|temperature'],['A high pressure of about 200 atmospheres.','200|high pressure|atm'],
  ['Higher pressure increases the rate because molecules are closer and collide more often.','rate|collision|collide|faster','increas|faster|more|speed']]),
],
Physics: [
 T(2019,'Define force, give its SI unit and name the two types of friction between solids.',4,[
  ['A force is that which changes or tends to change the state of rest or uniform motion of a body (a push or a pull).','chang|push|pull'],
  ['The SI unit is the newton (N).','newton'],['Static friction.','static'],['Kinetic (sliding or dynamic) friction.','kinetic|dynamic|sliding']]),
 T(2018,'A car starts from rest and reaches 20 m/s in 10 s. Calculate its acceleration and the distance covered.',2,[
  ['Acceleration = (20 - 0) / 10 = 2 m/s squared.','2'],['Distance = average speed x time = 10 x 10 = 100 m.','100']]),
 T(2018,'A band 10 cm long is stretched to 25 cm. What is the strain?',1,[['Strain = extension / original length = 15 / 10 = 1.5. It has no unit.','1\\.5|3/2']]),
 T(2021,'State Hooke\'s law.',1,[['Provided the elastic limit is not exceeded, the extension of a material is proportional to the force applied.','extension|stretch','proportional|varies','force|load|weight|tension','elastic limit|limit']],'Remember the condition.'),
 T(2019,'Explain latent heat and give two factors that affect evaporation.',3,[
  ['Latent heat is the heat absorbed or given out when a substance changes state at constant temperature.','heat|energy','state|phase|melt|boil','constant temperature|without|no change|same temperature'],
  ['Temperature affects the rate of evaporation.','temperature|heat of the'],['Surface area affects it.','surface area'],
  ['Wind (air movement) affects it.','wind|air movement|draught'],['Humidity affects it.','humidity|moisture|vapour pressure'],['The nature of the liquid affects it.','nature|type of liquid|boiling point']]),
],
};
