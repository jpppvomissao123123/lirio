// Exercícios de academia, por grupo muscular: [nome, séries]
const CATALOGO = {
 "Peito": [
  [
   "Supino reto com barra",
   "3 x 8-12"
  ],
  [
   "Supino reto com halteres",
   "3 x 8-12"
  ],
  [
   "Supino inclinado com barra",
   "3 x 8-12"
  ],
  [
   "Supino inclinado com halteres",
   "3 x 8-12"
  ],
  [
   "Supino declinado",
   "3 x 8-12"
  ],
  [
   "Supino na máquina",
   "3 x 8-12"
  ],
  [
   "Peck deck (voador)",
   "3 x 8-12"
  ],
  [
   "Crucifixo inclinado",
   "3 x 8-12"
  ],
  [
   "Crossover",
   "3 x 8-12"
  ]
 ],
 "Costas": [
  [
   "Puxada frontal",
   "3 x 8-12"
  ],
  [
   "Puxada com triângulo",
   "3 x 8-12"
  ],
  [
   "Barra fixa assistida (graviton)",
   "3 x 8-12"
  ],
  [
   "Remada curvada",
   "3 x 8-12"
  ],
  [
   "Remada baixa",
   "3 x 8-12"
  ],
  [
   "Remada cavalinho",
   "3 x 8-12"
  ],
  [
   "Remada unilateral com halter",
   "3 x 8-12"
  ],
  [
   "Pulldown com braços retos",
   "3 x 8-12"
  ],
  [
   "Extensão lombar",
   "3 x 8-12"
  ]
 ],
 "Pernas (frente)": [
  [
   "Agachamento livre",
   "3 x 8-12"
  ],
  [
   "Agachamento no hack",
   "3 x 8-12"
  ],
  [
   "Agachamento no Smith",
   "3 x 8-12"
  ],
  [
   "Leg press",
   "3 x 8-12"
  ],
  [
   "Cadeira extensora",
   "3 x 8-12"
  ],
  [
   "Afundo",
   "3 x 8-12"
  ],
  [
   "Agachamento búlgaro",
   "3 x 8-12"
  ],
  [
   "Cadeira adutora",
   "3 x 8-12"
  ],
  [
   "Panturrilha em pé",
   "3 x 8-12"
  ]
 ],
 "Pernas (posterior) e glúteo": [
  [
   "Terra romeno",
   "3 x 8-12"
  ],
  [
   "Stiff com halteres",
   "3 x 8-12"
  ],
  [
   "Mesa flexora",
   "3 x 8-12"
  ],
  [
   "Cadeira flexora",
   "3 x 8-12"
  ],
  [
   "Elevação pélvica",
   "3 x 8-12"
  ],
  [
   "Cadeira abdutora",
   "3 x 8-12"
  ],
  [
   "Glúteo no cabo",
   "3 x 8-12"
  ],
  [
   "Panturrilha sentado",
   "3 x 8-12"
  ]
 ],
 "Ombros": [
  [
   "Desenvolvimento com halteres",
   "3 x 8-12"
  ],
  [
   "Desenvolvimento militar com barra",
   "3 x 8-12"
  ],
  [
   "Desenvolvimento na máquina",
   "3 x 8-12"
  ],
  [
   "Elevação lateral",
   "3 x 8-12"
  ],
  [
   "Elevação lateral no cabo",
   "3 x 8-12"
  ],
  [
   "Elevação frontal",
   "3 x 8-12"
  ],
  [
   "Crucifixo inverso",
   "3 x 8-12"
  ],
  [
   "Face pull",
   "3 x 8-12"
  ],
  [
   "Encolhimento",
   "3 x 8-12"
  ]
 ],
 "Bíceps": [
  [
   "Rosca direta",
   "3 x 8-12"
  ],
  [
   "Rosca com barra W",
   "3 x 8-12"
  ],
  [
   "Rosca alternada",
   "3 x 8-12"
  ],
  [
   "Rosca martelo",
   "3 x 8-12"
  ],
  [
   "Rosca inclinada",
   "3 x 8-12"
  ],
  [
   "Rosca Scott",
   "3 x 8-12"
  ],
  [
   "Rosca concentrada",
   "3 x 8-12"
  ],
  [
   "Rosca no cabo",
   "3 x 8-12"
  ]
 ],
 "Tríceps": [
  [
   "Tríceps na polia",
   "3 x 8-12"
  ],
  [
   "Tríceps corda",
   "3 x 8-12"
  ],
  [
   "Tríceps francês",
   "3 x 8-12"
  ],
  [
   "Tríceps testa",
   "3 x 8-12"
  ],
  [
   "Supino fechado",
   "3 x 8-12"
  ],
  [
   "Tríceps no banco",
   "3 x 8-12"
  ],
  [
   "Tríceps acima da cabeça no cabo",
   "3 x 8-12"
  ]
 ],
 "Abdômen": [
  [
   "Abdominal na polia",
   "3 x 8-12"
  ],
  [
   "Abdominal na máquina",
   "3 x 8-12"
  ],
  [
   "Elevação de pernas",
   "3 x 8-12"
  ],
  [
   "Prancha",
   "3 x 20-45 s"
  ],
  [
   "Prancha lateral",
   "3 x 20-45 s"
  ],
  [
   "Rodinha abdominal",
   "3 x 8-12"
  ]
 ]
};
