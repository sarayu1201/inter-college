require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const mongoose = require("mongoose");
const { Course, Question, Leaderboard } = require("./models");

// 1. Copy exam generation helper functions from server.js

const STANDARD_SYLLABUS = [
  {
    subject: "Quantitative Aptitude",
    concepts: [
      { name: "Simplification & Approximation", weightage: "5-10 Marks", difficulty: "Easy" },
      { name: "Data Interpretation (DI)", weightage: "10-15 Marks", difficulty: "Hard" },
      { name: "Number Series (Missing & Wrong)", weightage: "5 Marks", difficulty: "Medium" },
      { name: "Arithmetic Word Problems", weightage: "10 Marks", difficulty: "Hard" }
    ]
  },
  {
    subject: "Reasoning Ability",
    concepts: [
      { name: "Puzzles & Seating Arrangement", weightage: "15-20 Marks", difficulty: "Hard" },
      { name: "Syllogism & Logical Reasoning", weightage: "5 Marks", difficulty: "Easy" },
      { name: "Coding-Decoding", weightage: "3-5 Marks", difficulty: "Easy" }
    ]
  },
  {
    subject: "English Language",
    concepts: [
      { name: "Reading Comprehension", weightage: "10 Marks", difficulty: "Hard" },
      { name: "Error Spotting & Grammar", weightage: "5 Marks", difficulty: "Medium" }
    ]
  }
];

function getSyllabusForCategory(category) {
  switch (category) {
    case "NEET / JEE":
      return [
        {
          subject: "Physics",
          concepts: [
            { name: "Kinematics", weightage: "6 Marks", difficulty: "Medium" },
            { name: "Force and Motion", weightage: "8 Marks", difficulty: "Medium" },
            { name: "Work and Energy", weightage: "6 Marks", difficulty: "Easy" },
            { name: "Electrostatics", weightage: "10 Marks", difficulty: "Hard" }
          ]
        },
        {
          subject: "Chemistry",
          concepts: [
            { name: "Organic Chemistry", weightage: "12 Marks", difficulty: "Hard" },
            { name: "Atomic Structure", weightage: "8 Marks", difficulty: "Medium" },
            { name: "Periodic Table", weightage: "6 Marks", difficulty: "Easy" },
            { name: "Chemical Bonding", weightage: "10 Marks", difficulty: "Hard" }
          ]
        },
        {
          subject: "Biology / Mathematics",
          concepts: [
            { name: "Cell Biology", weightage: "15 Marks", difficulty: "Medium" },
            { name: "Genetics", weightage: "15 Marks", difficulty: "Hard" },
            { name: "Human Physiology", weightage: "12 Marks", difficulty: "Medium" },
            { name: "Ecology", weightage: "10 Marks", difficulty: "Easy" }
          ]
        }
      ];
    case "UPSC / Civil":
      return [
        {
          subject: "General Studies I",
          concepts: [
            { name: "Indian History", weightage: "15 Marks", difficulty: "Hard" },
            { name: "Indian Polity", weightage: "20 Marks", difficulty: "Medium" }
          ]
        },
        {
          subject: "General Studies II",
          concepts: [
            { name: "Quantitative Aptitude", weightage: "30 Marks", difficulty: "Medium" },
            { name: "Logical Reasoning", weightage: "25 Marks", difficulty: "Easy" },
            { name: "Reading Comprehension", weightage: "25 Marks", difficulty: "Medium" }
          ]
        }
      ];
    case "State Exams":
      return [
        {
          subject: "General Studies",
          concepts: [
            { name: "Andhra Pradesh / Telangana State GK", weightage: "15 Marks", difficulty: "Easy" }
          ]
        },
        {
          subject: "Aptitude & English",
          concepts: [
            { name: "Quantitative Aptitude", weightage: "30 Marks", difficulty: "Medium" },
            { name: "General English", weightage: "20 Marks", difficulty: "Easy" }
          ]
        }
      ];
    default:
      return STANDARD_SYLLABUS;
  }
}

function generateQuantQuestion(i, category = "Bank & Insurance") {
  if (category === "NEET / JEE") {
    const physicsTopics = ["Kinematics", "Force and Motion", "Work and Energy", "Electrostatics"];
    const pTopic = physicsTopics[i % physicsTopics.length];
    if (pTopic === "Kinematics") {
      const v = 10 + (i % 6) * 5;
      const t = 2 + (i % 4) * 2;
      const d = v * t;
      return {
        q: `A car accelerates uniformly from rest to a velocity of ${v} m/s in ${t} seconds. Find the distance traveled by the car during this time interval.`,
        options: [`${d} m`, `${(d / 2).toFixed(0)} m`, `${d * 2} m`, `${(d * 1.5).toFixed(0)} m`],
        correct: 1,
        explanation: `Distance s = Average Velocity * Time. Since initial velocity u = 0 and final velocity v = ${v} m/s, Average Velocity = (u + v)/2 = ${v/2} m/s. Distance s = (${v}/2) * ${t} = ${(v/2)*t} meters. \n\n*Real-Life Example*: When a racer accelerates their motorcycle off a starting line to a speed of ${v} m/s in ${t} seconds, the actual track distance covered is exactly ${(v/2)*t} meters.`
      };
    } else if (pTopic === "Force and Motion") {
      const m = 2 + (i % 5) * 2;
      const a = 3 + (i % 4);
      const f = m * a;
      return {
        q: `A block of mass ${m} kg is kept on a frictionless horizontal table. What constant horizontal force is required to produce an acceleration of ${a} m/s²?`,
        options: [`${f} N`, `${f + 10} N`, `${(f / 2).toFixed(0)} N`, `${f * 2} N`],
        correct: 0,
        explanation: `According to Newton's Second Law: Force (F) = mass (m) * acceleration (a). Given mass = ${m} kg and acceleration = ${a} m/s². Force = ${m} * ${a} = ${f} Newtons. \n\n*Real-Life Example*: If you are pushing a groceries crate of mass ${m} kg across a smooth supermarket floor to accelerate it at ${a} m/s², you must exert a force of exactly ${f} Newtons.`
      };
    } else if (pTopic === "Work and Energy") {
      const f = 10 + (i % 5) * 10;
      const d = 5 + (i % 4) * 5;
      const w = f * d;
      return {
        q: `A constant force of ${f} N acts on a body and displaces it by ${d} meters in the direction of the force. Calculate the work done by this force.`,
        options: [`${w - 50} Joules`, `${w} Joules`, `${w + 100} Joules`, `${(w / 2).toFixed(0)} Joules`],
        correct: 1,
        explanation: `Work Done (W) = Force (F) * Displacement (d) * cos(theta). Since the displacement is in the direction of the force, theta = 0 and cos(0) = 1. W = ${f} * ${d} = ${w} Joules. \n\n*Real-Life Example*: If you drag a heavy travel suitcase along a terminal walkway with a force of ${f} N over a distance of ${d} meters, you expend exactly ${w} Joules of energy.`
      };
    } else {
      const q1 = 2 + (i % 3);
      const q2 = 5 + (i % 4);
      const r = 3;
      const f = ((9 * q1 * q2) / (r * r)).toFixed(2);
      return {
        q: `Two point charges of ${q1} µC and ${q2} µC are separated by a distance of ${r} meters in vacuum. Find the magnitude of the electrostatic force between them (k = 9 × 10⁹ N·m²/C²).`,
        options: [`${f} × 10⁻³ N`, `${(f * 2.5).toFixed(2)} × 10⁻³ N`, `${f} × 10⁻⁴ N`, `${(f * 1.5).toFixed(2)} × 10⁻³ N`],
        correct: 0,
        explanation: `Coulomb's Law: F = k * |q1 * q2| / r². Given q1 = ${q1} × 10⁻⁶ C, q2 = ${q2} × 10⁻⁶ C, and r = ${r} m. Force = (9 × 10⁹ * ${q1} × 10⁻⁶ * ${q2} × 10⁻⁶) / ${r * r} = (${9 * q1 * q2} × 10⁻³) / 9 = ${f} × 10⁻³ N. \n\n*Real-Life Example*: When static electricity builds up on two clothes items in a dryer carrying ${q1} µC and ${q2} µC charges respectively at a distance of ${r}m, they attract or repel with a force of ${f} milliNewtons.`
      };
    }
  }

  const mathTopics = ["Time and Work", "Profit and Loss", "Averages", "Interest", "Ratio and Proportion", "Speed, Time and Distance", "Simplification"];
  const topic = mathTopics[i % mathTopics.length];
  
  if (topic === "Time and Work") {
    const name1 = ["Rajesh", "Suresh", "Amit", "Rahul", "Priya", "Sneha", "Kiran"][i % 7];
    const name2 = ["Ramesh", "Ganesh", "Sumit", "Rohit", "Anjali", "Neha", "Arjun"][i % 7];
    const d1 = 10 + (i % 5) * 5;
    const d2 = 12 + (i % 4) * 6;
    const total = d1 * d2;
    const combined = (d1 * d2) / (d1 + d2);
    const ans = combined.toFixed(1);
    
    return {
      q: `${name1} can complete a task in ${d1} days, and ${name2} can complete the same task in ${d2} days. If they work together, how many days will they take to complete the task?`,
      options: [`${ans} days`, `${(combined + 2.1).toFixed(1)} days`, `${(combined - 1.5).toFixed(1)} days`, `${(combined * 1.3).toFixed(1)} days`],
      correct: 0,
      explanation: `Combined Work Formula: Time = (d1 * d2) / (d1 + d2). Given d1 = ${d1} and d2 = ${d2}. Combined time = (${d1} * ${d2}) / (${d1} + ${d2}) = ${total} / ${d1 + d2} = ${ans} days. \n\n*Real-Life Example*: If ${name1} and ${name2} are organizing files in an office database, collaborating allows them to combine their speeds, reducing the overall completion time to just ${ans} days.`
    };
  } else if (topic === "Profit and Loss") {
    const item = ["laptop", "mobile phone", "bicycle", "watch", "camera", "tablet", "headphones"][i % 7];
    const cp = 500 + (i % 8) * 150;
    const profitPct = 10 + (i % 5) * 5;
    const profitAmt = (cp * profitPct) / 100;
    const sp = cp + profitAmt;
    
    return {
      q: `A dealer buys a ${item} for Rs. ${cp} and sells it at a profit of ${profitPct}%. What is the selling price of the ${item}?`,
      options: [`Rs. ${sp - 30}`, `Rs. ${sp}`, `Rs. ${sp + 45}`, `Rs. ${cp - profitAmt}`],
      correct: 1,
      explanation: `Selling Price (SP) = Cost Price (CP) * (100 + Profit%) / 100. Given CP = ${cp} and Profit = ${profitPct}%. SP = ${cp} * (100 + ${profitPct}) / 100 = Rs. ${sp}. \n\n*Real-Life Example*: If you buy a ${item} at a wholesale market for Rs. ${cp} and resell it online with a ${profitPct}% markup, your customers pay Rs. ${sp}, netting you a profit of Rs. ${profitAmt}.`
    };
  } else if (topic === "Averages") {
    const count = 4 + (i % 4);
    const oldAvg = 40 + (i % 5) * 5;
    const newVal = 80 + (i % 8) * 5;
    const newAvg = (oldAvg * count + newVal) / (count + 1);
    const ans = newAvg.toFixed(1);
    
    return {
      q: `The average weight of ${count} students is ${oldAvg} kg. If a teacher weighing ${newVal} kg joins the group, what is the new average weight of the group?`,
      options: [`${(newAvg + 1.5).toFixed(1)} kg`, `${(newAvg - 1.2).toFixed(1)} kg`, `${ans} kg`, `${(newAvg * 1.05).toFixed(1)} kg`],
      correct: 2,
      explanation: `Total weight initially = ${count} * ${oldAvg} = ${oldAvg * count} kg. New total weight = ${oldAvg * count} + ${newVal} = ${oldAvg * count + newVal} kg. Total members = ${count + 1}. New Average = ${oldAvg * count + newVal} / ${count + 1} = ${ans} kg. \n\n*Real-Life Example*: If a small delivery business operates ${count} mini trucks with average cargo of ${oldAvg} tons, adding one large container truck carrying ${newVal} tons raises the average cargo per truck to ${ans} tons.`
    };
  } else if (topic === "Interest") {
    const p = 1000 + (i % 8) * 1000;
    const r = 5 + (i % 4);
    const t = 2 + (i % 3);
    const si = (p * r * t) / 100;
    
    return {
      q: `What is the simple interest earned on a principal amount of Rs. ${p} at an annual interest rate of ${r}% over a period of ${t} years?`,
      options: [`Rs. ${si - 25}`, `Rs. ${si + 40}`, `Rs. ${si}`, `Rs. ${si + 100}`],
      correct: 2,
      explanation: `Simple Interest (SI) = (P * R * T) / 100. P = ${p}, R = ${r}%, T = ${t} years. SI = (${p} * ${r} * ${t}) / 100 = Rs. ${si}. \n\n*Real-Life Example*: If you deposit Rs. ${p} in a savings cooperative scheme that guarantees ${r}% simple interest yearly, you will earn Rs. ${si} as profit after ${t} years.`
    };
  } else if (topic === "Ratio and Proportion") {
    const valA = 2 + (i % 3);
    const valB = 3 + (i % 4);
    const factor = 10 + (i % 8) * 5;
    const total = (valA + valB) * factor;
    const shareA = valA * factor;
    
    return {
      q: `A sum of Rs. ${total} is divided between A and B in the ratio ${valA}:${valB}. What is the share of A?`,
      options: [`Rs. ${shareA}`, `Rs. ${shareA + 30}`, `Rs. ${shareA - 20}`, `Rs. ${total - shareA}`],
      correct: 0,
      explanation: `Total parts = ${valA} + ${valB} = ${valA + valB}. Value of 1 part = ${total} / ${valA + valB} = ${factor}. Share of A = ${valA} parts * ${factor} = Rs. ${shareA}. \n\n*Real-Life Example*: If two business partners divide a profit of Rs. ${total} in a ratio of ${valA}:${valB} based on their startup investments, Partner A receives a dividend of exactly Rs. ${shareA}.`
    };
  } else if (topic === "Speed, Time and Distance") {
    const speedKmh = 36 + (i % 5) * 18;
    const speedMs = speedKmh * (5/18);
    const t = 10 + (i % 8) * 2;
    const length = speedMs * t;
    
    return {
      q: `A train running at a speed of ${speedKmh} km/h crosses a stationary pole in ${t} seconds. What is the length of the train?`,
      options: [`${length - 40} meters`, `${length} meters`, `${length + 50} meters`, `${length * 1.5} meters`],
      correct: 1,
      explanation: `Speed in m/s = ${speedKmh} * (5/18) = ${speedMs} m/s. Length of train (Distance) = Speed * Time = ${speedMs} * ${t} = ${length} meters. \n\n*Real-Life Example*: A railway system designer calculating crossing clearances determines that a train traveling at ${speedKmh} km/h takes ${t} seconds to clear a signal gantry, meaning its physical length is exactly ${length} meters.`
    };
  } else {
    const num1 = 10 + (i % 8) * 2;
    const num2 = 3 + (i % 4) * 2;
    const num3 = 10 + (i % 5) * 5;
    const ans = num1 * num2 + num3;
    
    return {
      q: `Simplify the expression using BODMAS rules: ${num1} × ${num2} + ${num3} = ?`,
      options: [`${ans - 10}`, `${ans + 15}`, `${num1 * (num2 + num3)}`, `${ans}`],
      correct: 3,
      explanation: `By BODMAS rules, perform multiplication before addition: ${num1} × ${num2} = ${num1 * num2}. Then perform addition: ${num1 * num2} + ${num3} = ${ans}. \n\n*Real-Life Example*: If you buy ${num2} cases of apples at Rs. ${num1} per case, and pay a flat cargo delivery fee of Rs. ${num3}, the total invoice amount is exactly Rs. ${ans}.`
    };
  }
}

function generateReasoningQuestion(i, category = "Bank & Insurance") {
  if (category === "NEET / JEE") {
    const chemTopics = ["Organic Chemistry", "Atomic Structure", "Periodic Table", "Chemical Bonding"];
    const cTopic = chemTopics[i % chemTopics.length];
    if (cTopic === "Organic Chemistry") {
      return {
        q: `Which of the following organic compounds will yield a silver mirror when treated with Ammoniacal Silver Nitrate (Tollens' reagent)?`,
        options: ["Acetone", "Acetaldehyde", "Ethanol", "Diethyl ether"],
        correct: 1,
        explanation: `Ammoniacal Silver Nitrate is reduced to metallic silver (silver mirror) by aldehydes but not by ketones, alcohols, or ethers. Acetaldehyde is an aldehyde and reacts positively. \n\n*Real-Life Example*: Tollens' chemical reduction is used in crafting vintage silver mirrors by washing the glass with a solution of aldehydes to coat it with metallic silver.`
      };
    } else if (cTopic === "Atomic Structure") {
      const n = 2 + (i % 3);
      const orbitals = n * n;
      return {
        q: `What is the total number of atomic orbitals associated with the principal quantum number n = ${n}?`,
        options: [`${orbitals}`, `${n * 2}`, `${orbitals + 2}`, `${n}`],
        correct: 0,
        explanation: `The total number of orbitals in a shell with principal quantum number n is given by the formula n². For n = ${n}, number of orbitals = ${n}² = ${orbitals}. \n\n*Real-Life Example*: Quantum mechanics rules determine how electrons pack in shells. For shell ${n}, there are exactly ${orbitals} separate sub-atomic orbitals where electrons can reside.`
      };
    } else if (cTopic === "Periodic Table") {
      return {
        q: `Identify the element with the highest electronegativity value in the modern periodic table.`,
        options: ["Oxygen", "Chlorine", "Fluorine", "Nitrogen"],
        correct: 2,
        explanation: `Fluorine is the most electronegative element on the Pauling scale (value 3.98) due to its small atomic radius and high nuclear attraction. \n\n*Real-Life Example*: Due to its extreme electronegativity, fluorine is highly reactive and forms robust bonds, which is why Teflon (fluorocarbon) coating is incredibly non-stick and heat-resistant.`
      };
    } else {
      return {
        q: `Which of the following molecules exhibits a planar triangular shape according to VSEPR theory?`,
        options: ["Ammonia (NH₃)", "Boron trifluoride (BF₃)", "Water (H₂O)", "Methane (CH₄)"],
        correct: 1,
        explanation: `Boron trifluoride has 3 bond pairs and 0 lone pairs on the central Boron atom. It has sp² hybridization and forms a symmetric planar triangular geometry. \n\n*Real-Life Example*: The planar shape of molecules like BF₃ allows them to act as electrophiles in chemical catalysts, facilitating bonds in industrial polymer synthesis.`
      };
    }
  }

  const reasoningTopics = ["Syllogism", "Coding-Decoding", "Blood Relation", "Direction Sense", "Ordering", "Seating Arrangement"];
  const topic = reasoningTopics[i % reasoningTopics.length];
  
  if (topic === "Syllogism") {
    const item1 = ["Pens", "Books", "Phones", "Bottles", "Tables"][i % 5];
    const item2 = ["Papers", "Notebooks", "Laptops", "Glasses", "Desks"][i % 5];
    const item3 = ["Erasers", "Pencils", "Chargers", "Covers", "Stools"][i % 5];
    
    return {
      q: `Statements:\n1. All ${item1} are ${item2}.\n2. No ${item2} is ${item3}.\n\nConclusions:\nI. No ${item1} is ${item3}.\nII. Some ${item2} are ${item1}.`,
      options: ["Only conclusion I follows", "Only conclusion II follows", "Both conclusions I and II follow", "Neither conclusion follows"],
      correct: 2,
      explanation: `All ${item1} lie inside ${item2}. Since no ${item2} touches ${item3}, the circle of ${item1} cannot touch ${item3} either, so I follows. Also, there is a clear overlap of ${item2} with ${item1}, so II follows. Both follow. \n\n*Real-Life Example*: If all smartphones (${item1}) are gadgets (${item2}), and no gadget is a vegetable (${item3}), then no smartphone is a vegetable, and some gadgets are smartphones.`
    };
  } else if (topic === "Coding-Decoding") {
    const word = ["BANK", "EXAM", "TEST", "PREP", "QUIZ"][i % 5];
    const shift = 1 + (i % 2);
    let coded = "";
    for (let charIdx = 0; charIdx < word.length; charIdx++) {
      coded += String.fromCharCode(word.charCodeAt(charIdx) + shift);
    }
    const targetWord = ["ROSE", "LILY", "MINT", "SAGE", "FERN"][i % 5];
    let targetCoded = "";
    for (let charIdx = 0; charIdx < targetWord.length; charIdx++) {
      targetCoded += String.fromCharCode(targetWord.charCodeAt(charIdx) + shift);
    }
    
    return {
      q: `If the word '${word}' is coded as '${coded}' in a certain code language, how will the word '${targetWord}' be coded in the same language?`,
      options: [`${targetCoded}`, `${targetCoded.substring(1) + targetCoded[0]}`, `None of the options`, `${targetWord.toLowerCase()}`],
      correct: 0,
      explanation: `The coding logic shifts each letter forward by +${shift} positions in the alphabet. Shifting the letters of '${targetWord}' forward by +${shift} yields '${targetCoded}'. \n\n*Real-Life Example*: Basic military ciphers (like the Caesar cipher) shift letters by a set key (+${shift}) to transmit private orders that are unreadable without the decryption key.`
    };
  } else if (topic === "Blood Relation") {
    const relative = ["sister's son", "brother's daughter", "mother's brother", "father's sister"][i % 4];
    const relationName = ["nephew", "niece", "uncle", "aunt"][i % 4];
    const name = ["Ankita", "Bhavna", "Charu", "Deepak"][i % 4];
    
    return {
      q: `Pointing to a person, ${name} says: 'He/She is the only child of my ${relative}.' How is that person related to ${name}?`,
      options: [`Brother/Sister`, `${relationName}`, `Cousin`, `Father/Mother`],
      correct: 1,
      explanation: `My ${relative}'s only child corresponds directly to my ${relationName}. \n\n*Real-Life Example*: In a family directory, introducing a guest as the only child of your mother's brother simply means he is your cousin, or if he is your father's sister's child, your cousin.`
    };
  } else if (topic === "Direction Sense") {
    const dir1 = ["North", "East", "South", "West"][i % 4];
    const dist1 = 5 + (i % 4) * 5;
    const dist2 = 12;
    const ansDist = Math.sqrt(dist1*dist1 + dist2*dist2).toFixed(1);
    
    return {
      q: `A student walks ${dist1}m ${dir1} from the entrance, turns right and walks ${dist2}m. What is the shortest distance between the student's final position and the starting point?`,
      options: [`${(dist1 + dist2)}m`, `${(parseFloat(ansDist) + 3).toFixed(1)}m`, `${ansDist}m`, `${(dist1 - dist2 + 10)}m`],
      correct: 2,
      explanation: `The student's path forms a right-angled triangle. Hypotenuse = sqrt(${dist1}² + ${dist2}²) = sqrt(${dist1*dist1} + ${dist2*dist2}) = ${ansDist} meters. \n\n*Real-Life Example*: If a surveyor maps out a road turning right by 90 degrees, a straight line-of-sight laser rangefinder measures a direct return path of ${ansDist} meters.`
    };
  } else if (topic === "Ordering") {
    return {
      q: `Five students A, B, C, D, and E scored different marks in an exam. B scored more than C but less than E. D scored less than C. A scored the highest. Who scored the second highest?`,
      options: ["B", "C", "E", "D"],
      correct: 2,
      explanation: `Ranking: A is highest. B > C, and E > B. So A > E > B > C. D scored less than C, so A > E > B > C > D. The second highest score belongs to E. \n\n*Real-Life Example*: On a merit scholarship list, if student A gets Rank 1 and student E gets Rank 2, student E receives the second highest stipend.`
    };
  } else {
    return {
      q: `Six people P, Q, R, S, T, and U sit in a circle facing the center. P is opposite S. Q sits to the immediate left of P. T sits opposite Q. R is between S and T. Who sits opposite U?`,
      options: ["R", "S", "P", "T"],
      correct: 0,
      explanation: `Arranging the circle clockwise: P, Q, U, S, R, T. R sits directly opposite U. \n\n*Real-Life Example*: Around a circular boardroom table with six directors, chairs are arranged symmetrically so Director R faces Director U for face-to-face negotiations.`
    };
  }
}

function generateEnglishQuestion(i, category = "Bank & Insurance") {
  if (category === "NEET / JEE") {
    const bioTopics = ["Cell Biology", "Genetics", "Human Physiology", "Ecology"];
    const bTopic = bioTopics[i % bioTopics.length];
    if (bTopic === "Cell Biology") {
      return {
        q: `Which of the following cellular organelles is responsible for synthesizing adenosine triphosphate (ATP), the energy currency of the cell?`,
        options: ["Lysosome", "Ribosome", "Mitochondria", "Golgi apparatus"],
        correct: 2,
        explanation: `Mitochondria carry out aerobic respiration, producing ATP via the electron transport chain, which is why they are called the powerhouses of the cell. \n\n*Real-Life Example*: Much like a hydroelectric power plant generates electricity to power a city, mitochondria generate ATP to fuel all cellular activities.`
      };
    } else if (bTopic === "Genetics") {
      return {
        q: `A human cell undergoing normal meiosis will produce gametes containing how many chromosomes?`,
        options: ["46 chromosomes", "23 chromosomes", "92 chromosomes", "12 chromosomes"],
        correct: 1,
        explanation: `Meiosis is a reduction division that halves the chromosome number from diploid (2n=46) to haploid (n=23) in sperm and egg cells. \n\n*Real-Life Example*: When egg and sperm cells fuse during fertilization, their 23 chromosomes combine to restore the standard 46 chromosomes in the offspring.`
      };
    } else if (bTopic === "Human Physiology") {
      return {
        q: `Which hormone is secreted by the beta cells of the pancreas to regulate blood glucose levels?`,
        options: ["Glucagon", "Insulin", "Adrenaline", "Thyroxine"],
        correct: 1,
        explanation: `Insulin is produced by the pancreatic beta cells and lowers blood glucose by promoting its uptake into body cells and liver glycogen storage. \n\n*Real-Life Example*: After eating a sugary dessert, the pancreas releases insulin to keep blood sugar stable. A lack of insulin leads to diabetes.`
      };
    } else {
      return {
        q: `In an ecological pyramid, which trophic level represents primary consumers that feed directly on green plants?`,
        options: ["First Trophic Level", "Second Trophic Level", "Third Trophic Level", "Fourth Trophic Level"],
        correct: 1,
        explanation: `Green plants (producers) occupy the first trophic level. Herbivores (primary consumers) feed on them and occupy the second trophic level. \n\n*Real-Life Example*: In a forest ecosystem, caterpillars and deer feed directly on green leaves, acting as the second level of energy transfer.`
      };
    }
  }

  if (category === "UPSC / Civil") {
    const gsTopics = ["Indian History", "Indian Polity"];
    const gsTopic = gsTopics[i % gsTopics.length];
    if (gsTopic === "Indian History") {
      return {
        q: `The Battle of Plassey, which laid the foundation of British rule in India, was fought in which year?`,
        options: ["1757", "1764", "1857", "1885"],
        correct: 0,
        explanation: `The Battle of Plassey was fought on June 23, 1757, between the Nawab of Bengal, Siraj-ud-Daulah, and the British East India Company led by Robert Clive. \n\n*Real-Life Example*: Historical battle victories, like Plassey, allowed private trading firms to assume administrative and tax revenue collecting roles over vast territories.`
      };
    } else {
      return {
        q: `Which Article of the Indian Constitution guarantees the Right to Equality before the law?`,
        options: ["Article 19", "Article 21", "Article 14", "Article 32"],
        correct: 2,
        explanation: `Article 14 of the Constitution states that the State shall not deny to any person equality before the law or the equal protection of the laws within India. \n\n*Real-Life Example*: Article 14 ensures that a high-ranking politician and an ordinary citizen are subjected to the same traffic laws and judicial trials.`
      };
    }
  }

  const englishTopics = ["Error Spotting", "Fill in the Blanks", "Synonyms & Antonyms", "Sentence Correction"];
  const topic = englishTopics[i % englishTopics.length];
  
  if (topic === "Error Spotting") {
    const items = [
      { s: "Neither the teacher nor the students was present in the class.", err: "was present", corr: "were present" },
      { s: "One of the most important factor for success is consistency.", err: "important factor", corr: "important factors" }
    ];
    const item = items[i % items.length];
    return {
      q: `Identify the grammatically incorrect segment in the following sentence:\n"${item.s}"`,
      options: [item.err, "No error", "was present in", "One of the"],
      correct: 0,
      explanation: `The segment "${item.err}" is incorrect and should be replaced with "${item.corr}". Subject-verb agreement rules require the verb to agree with the closer subject in neither/nor constructions. \n\n*Real-Life Example*: In editing business proposals or corporate emails, checking subject-verb agreements prevents grammatical slips that look unprofessional.`
    };
  } else if (topic === "Fill in the Blanks") {
    return {
      q: `Fill in the blank with the most appropriate option:\n"Due to heavy rains, the match was _______ until next week."`,
      options: ["put off", "put out", "put up", "put in"],
      correct: 0,
      explanation: `The phrasal verb 'put off' means to postpone or delay. In this context, the match was postponed. \n\n*Real-Life Example*: In project management, when critical components are delayed, the launch is 'put off' to allow schedules to align.`
    };
  } else if (topic === "Synonyms & Antonyms") {
    return {
      q: `What is the synonym of the word 'MITIGATE'?`,
      options: ["Aggravate", "Alleviate", "Prolong", "Increase"],
      correct: 1,
      explanation: `'Mitigate' means to make less severe, serious, or painful. 'Alleviate' is its direct synonym. \n\n*Real-Life Example*: When constructing coastal breakwaters, engineers seek to 'mitigate' (alleviate) the damage caused by heavy wave erosion during storms.`
    };
  } else {
    return {
      q: `Correct the underlined portion of the sentence: "Having worked all night, the report was completed."`,
      options: [
        "Having worked all night, he completed the report.",
        "Working all night, the report was completed.",
        "The report was completed after working all night.",
        "Having worked all night, completion of the report occurred."
      ],
      correct: 0,
      explanation: `The original sentence contains a dangling modifier. The subject of 'having worked' must be a person ('he'), not the 'report'. Option A resolves this. \n\n*Real-Life Example*: Writing clear instruction manuals requires assigning active verbs to real operators, ensuring readers know exactly who performs which action.`
    };
  }
}

function generateGeneralAwarenessQuestion(i, category = "Bank & Insurance") {
  if (category === "NEET / JEE") {
    const gsQ = [
      { q: "Which chemical element is present at the center of the chlorophyll molecule in plants?", opts: ["Iron", "Magnesium", "Copper", "Calcium"], corr: 1, exp: "Chlorophyll contains a magnesium ion coordinated inside a porphyrin ring." },
      { q: "What is the approximate speed of light in a vacuum?", opts: ["3 × 10⁸ m/s", "3 × 10⁵ m/s", "1.5 × 10⁸ m/s", "3 × 10⁶ m/s"], corr: 0, exp: "The speed of light in vacuum is approximately 299,792,458 m/s, or 3 × 10⁸ m/s." }
    ];
    const item = gsQ[i % gsQ.length];
    return {
      q: item.q,
      options: item.opts,
      correct: item.corr,
      explanation: `${item.exp} \n\n*Real-Life Example*: Magnesium gives leaves their green color. Without it, plants suffer from chlorosis, yellowing because they cannot make chlorophyll.`
    };
  }

  if (category === "UPSC / Civil") {
    const civilQ = [
      { q: "Which is the longest river that flows entirely within the territorial boundaries of India?", opts: ["Ganga", "Godavari", "Krishna", "Narmada"], corr: 1, exp: "The Godavari is the longest river flowing entirely within India, running for 1,465 km from Nashik to the Bay of Bengal." },
      { q: "What term describes a persistent and general increase in the price level of goods and services in an economy over time?", opts: ["Inflation", "Deflation", "Stagflation", "Recession"], opts: ["Inflation", "Deflation", "Stagflation", "Recession"], corr: 0, exp: "Inflation is the rate at which the general level of prices for goods and services rises, eroding purchasing power." }
    ];
    const item = civilQ[i % civilQ.length];
    return {
      q: item.q,
      options: item.options,
      correct: item.correct || item.corr,
      explanation: `${item.exp} \n\n*Real-Life Example*: When inflation occurs, a basket of groceries that cost Rs. 1,000 last year might cost Rs. 1,070 this year, reducing the value of your cash savings.`
    };
  }

  if (category === "State Exams") {
    const stateQ = [
      { q: "Which sacred river flows directly through the city of Rajahmundry in Andhra Pradesh?", opts: ["Krishna River", "Godavari River", "Pennar River", "Tungabhadra River"], corr: 1, exp: "The holy Godavari River flows through Rajahmundry, where the famous Godavari Arch Bridge and Pushkar Ghats are located." },
      { q: "Who served as the first Chief Minister of Andhra Pradesh after its formation as a linguistic state in 1956?", opts: ["Tanguturi Prakasam", "Neelam Sanjiva Reddy", "Damodaram Sanjivayya", "Burgula Ramakrishna Rao"], corr: 1, exp: "Neelam Sanjiva Reddy was the first Chief Minister of Andhra Pradesh (1956-1960) and later became the 6th President of India." }
    ];
    const item = stateQ[i % stateQ.length];
    return {
      q: item.q,
      options: item.opts,
      correct: item.corr,
      explanation: `${item.exp} \n\n*Real-Life Example*: Rajahmundry hosts the massive Godavari Pushkaram festival every 12 years along the banks of the Godavari River, attracting millions of pilgrims.`
    };
  }

  const bankingQ = [
    { q: "What does the term 'Repo Rate' stand for in Reserve Bank of India monetary policy?", opts: ["Repurchase Rate", "Refinancing Rate", "Real-time Payment Rate", "Re-lending Rate"], corr: 0, exp: "Repo Rate is the Repurchase Rate at which the RBI lends money to commercial banks in exchange for government securities." },
    { q: "Which of the following is the regulatory body for insurance companies in India?", opts: ["SEBI", "IRDAI", "RBI", "NABARD"], corr: 1, exp: "The Insurance Regulatory and Development Authority of India (IRDAI) regulates and licenses the insurance sector in India." }
  ];
  const item = bankingQ[i % bankingQ.length];
  return {
    q: item.q,
    options: item.opts,
    correct: item.corr,
    explanation: `${item.exp} \n\n*Real-Life Example*: When the RBI increases the Repo Rate, commercial banks borrow at higher costs. They pass this cost to consumers, increasing home and car loan EMI interest rates.`
  };
}

function generateQuestionsPool(category = "Bank & Insurance") {
  const pool = [];
  for (let i = 0; i < 400; i++) {
    if (i < 100) {
      pool.push(generateQuantQuestion(i, category));
    } else if (i < 200) {
      pool.push(generateReasoningQuestion(i, category));
    } else if (i < 250) {
      pool.push(generateEnglishQuestion(i, category));
    } else if (i < 300) {
      pool.push(generateGeneralAwarenessQuestion(i, category));
    } else if (i < 330) {
      pool.push(generateGeneralAwarenessQuestion(i, category));
    } else if (i < 360) {
      pool.push(generateQuantQuestion(i, category));
    } else if (i < 380) {
      pool.push(generateReasoningQuestion(i, category));
    } else {
      pool.push(generateEnglishQuestion(i, category));
    }
  }
  return pool;
}

// 2. All exams data mapping

const ALL_EXAMS = [
  // Bank & Insurance
  { id: "sbi_po", title: "SBI PO", category: "Bank & Insurance", logoType: "sbi", price: 8999, mrp: 14999, duration: "6 Months" },
  { id: "sbi_clerk", title: "SBI Clerk", category: "Bank & Insurance", logoType: "sbi", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "ibps_rrb_clerk", title: "IBPS RRB Clerk", category: "Bank & Insurance", logoType: "ibps", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "ibps_rrb_po", title: "IBPS RRB PO", category: "Bank & Insurance", logoType: "ibps", price: 8999, mrp: 14999, duration: "6 Months" },
  { id: "ibps_po", title: "IBPS PO", category: "Bank & Insurance", logoType: "ibps", price: 8999, mrp: 14999, duration: "6 Months" },
  { id: "ibps_clerk", title: "IBPS Clerk", category: "Bank & Insurance", logoType: "ibps", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "nicl_ao", title: "NICL AO", category: "Bank & Insurance", logoType: "oicl", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "nicl_assistant", title: "NICL Assistant", category: "Bank & Insurance", logoType: "oicl", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "niacl_ao", title: "NIACL AO", category: "Bank & Insurance", logoType: "oicl", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "niacl_assistant", title: "NIACL Assistant", category: "Bank & Insurance", logoType: "oicl", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "ibps_so", title: "IBPS SO", category: "Bank & Insurance", logoType: "ibps", price: 7999, mrp: 12999, duration: "6 Months" },
  { id: "ibps_afo", title: "IBPS AFO", category: "Bank & Insurance", logoType: "ibps", price: 7999, mrp: 12999, duration: "6 Months" },
  { id: "lic_aao", title: "LIC AAO", category: "Bank & Insurance", logoType: "lic", price: 8999, mrp: 14999, duration: "5 Months" },
  { id: "lic_aao_so", title: "LIC AAO SO/ AE Specialist", category: "Bank & Insurance", logoType: "lic", price: 8999, mrp: 14999, duration: "5 Months" },
  { id: "lic_ado", title: "LIC ADO", category: "Bank & Insurance", logoType: "lic", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "lic_assistant", title: "LIC Assistant Exam", category: "Bank & Insurance", logoType: "lic", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "lic_hfl", title: "LIC HFL", category: "Bank & Insurance", logoType: "lic_hfl", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "rbi_assistant", title: "RBI Assistant", category: "Bank & Insurance", logoType: "rbi", price: 6999, mrp: 11999, duration: "6 Months" },
  { id: "bob_lbo", title: "BoB LBO", category: "Bank & Insurance", logoType: "bob", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "sbi_apprentice", title: "SBI Apprentice", category: "Bank & Insurance", logoType: "sbi", price: 4999, mrp: 7999, duration: "4 Months" },
  { id: "bank_of_mh", title: "Bank of MH Manipal", category: "Bank & Insurance", logoType: "bank_mh", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "canara_bank_po", title: "Canara Bank PO", category: "Bank & Insurance", logoType: "canara", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "dena_bank_po", title: "Dena Bank PO", category: "Bank & Insurance", logoType: "dena", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "ecgc_po", title: "ECGC PO", category: "Bank & Insurance", logoType: "ecgc", price: 8999, mrp: 14999, duration: "6 Months" },
  { id: "esic_sso", title: "ESIC SSO", category: "Bank & Insurance", logoType: "esic", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "esic_udc", title: "ESIC UDC", category: "Bank & Insurance", logoType: "esic", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "gic_am", title: "GIC Assistant Manager", category: "Bank & Insurance", logoType: "gic", price: 8999, mrp: 14999, duration: "5 Months" },
  { id: "idbi_am", title: "IDBI Assistant Manager", category: "Bank & Insurance", logoType: "idbi", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "idbi_executive", title: "IDBI Executive", category: "Bank & Insurance", logoType: "idbi", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "indian_bank_po", title: "Indian Bank PO", category: "Bank & Insurance", logoType: "indian_bank", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "ippb_officer", title: "IPPB Officer", category: "Bank & Insurance", logoType: "ippb", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "lakshmi_vilas", title: "Lakshmi Vilas Bank PO", category: "Bank & Insurance", logoType: "lvb", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "nainital_bank", title: "Nainital Bank", category: "Bank & Insurance", logoType: "nainital", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "nainital_po", title: "Nainital Bank PO", category: "Bank & Insurance", logoType: "nainital", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "nhb_assistant", title: "NHB Assistant", category: "Bank & Insurance", logoType: "nhb", price: 6999, mrp: 10999, duration: "5 Months" },
  { id: "oicl_ao", title: "OICL AO", category: "Bank & Insurance", logoType: "oicl", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "pnb_it", title: "PNB IT Officer", category: "Bank & Insurance", logoType: "pnb", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "central_warehouse", title: "Central Warehousing Corp", category: "Bank & Insurance", logoType: "central", price: 6999, mrp: 10999, duration: "5 Months" },
  { id: "epfo_assistant", title: "EPFO Assistant", category: "Bank & Insurance", logoType: "epfo", price: 6999, mrp: 10999, duration: "5 Months" },
  { id: "fci_manager", title: "FCI Manager", category: "Bank & Insurance", logoType: "fci", price: 7999, mrp: 12999, duration: "5 Months" },

  // SSC Exams
  { id: "ssc_cgl", title: "SSC CGL", category: "SSC Exams", logoType: "ssc", price: 9999, mrp: 16999, duration: "8 Months" },
  { id: "ssc_chsl", title: "SSC CHSL", category: "SSC Exams", logoType: "ssc", price: 6999, mrp: 11999, duration: "6 Months" },
  { id: "ssc_mts", title: "SSC MTS", category: "SSC Exams", logoType: "ssc", price: 4999, mrp: 8999, duration: "5 Months" },
  { id: "ssc_cpo", title: "SSC CPO", category: "SSC Exams", logoType: "ssc", price: 7999, mrp: 12999, duration: "6 Months" },
  { id: "ssc_gd", title: "SSC GD Constable", category: "SSC Exams", logoType: "ssc", price: 4999, mrp: 7999, duration: "4 Months" },
  { id: "ssc_steno", title: "SSC Stenographer", category: "SSC Exams", logoType: "ssc", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "delhi_police", title: "Delhi Police Constable", category: "SSC Exams", logoType: "delhi_police", price: 4999, mrp: 7999, duration: "4 Months" },
  { id: "ssc_selection", title: "SSC Selection Post", category: "SSC Exams", logoType: "ssc", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "ssc_je", title: "SSC JE (Junior Engineer)", category: "SSC Exams", logoType: "ssc", price: 7999, mrp: 12999, duration: "6 Months" },
  { id: "ssc_jht", title: "SSC JHT (Translator)", category: "SSC Exams", logoType: "ssc", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "ssc_cgl_tier2", title: "SSC CGL Tier-2 Special", category: "SSC Exams", logoType: "ssc", price: 6999, mrp: 10999, duration: "4 Months" },
  { id: "ssc_chsl_tier2", title: "SSC CHSL Tier-2 Focus", category: "SSC Exams", logoType: "ssc", price: 4999, mrp: 7999, duration: "3 Months" },
  { id: "ssc_cpo_paper2", title: "SSC CPO Paper-2 English", category: "SSC Exams", logoType: "ssc", price: 5999, mrp: 9999, duration: "3 Months" },
  { id: "ssc_mts_havildar", title: "SSC MTS & Havildar", category: "SSC Exams", logoType: "ssc", price: 4999, mrp: 8999, duration: "5 Months" },
  { id: "ssc_imd", title: "SSC IMD Scientific Asst", category: "SSC Exams", logoType: "ssc", price: 7999, mrp: 12999, duration: "6 Months" },
  { id: "delhi_police_hc", title: "Delhi Police Head Constable", category: "SSC Exams", logoType: "delhi_police", price: 4999, mrp: 7999, duration: "5 Months" },

  // Railways
  { id: "rrb_asm", title: "RRB Assistant Station Master (ASM)", category: "RRB & Railways", logoType: "rrb", price: 6999, mrp: 11999, duration: "6 Months" },
  { id: "rrb_tc", title: "Railway TC", category: "RRB & Railways", logoType: "rrb", price: 4999, mrp: 7999, duration: "5 Months" },
  { id: "rrb_ntpc_tamil", title: "RRB NTPC (Tamil)", category: "RRB & Railways", logoType: "rrb", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "rrb_tte", title: "Railway TTE", category: "RRB & Railways", logoType: "rrb", price: 4999, mrp: 7999, duration: "5 Months" },
  { id: "rrb_ntpc_malayalam", title: "RRB NTPC (Malayalam)", category: "RRB & Railways", logoType: "rrb", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "rrb_technician", title: "RRB Technician", category: "RRB & Railways", logoType: "rrb", price: 4999, mrp: 7999, duration: "5 Months" },
  { id: "rrb_ntpc", title: "RRB (NTPC)", category: "RRB & Railways", logoType: "rrb", price: 6999, mrp: 11999, duration: "6 Months" },
  { id: "rrb_group_d", title: "RRB/RRC Group D", category: "RRB & Railways", logoType: "rrb", price: 4999, mrp: 7999, duration: "5 Months" },
  { id: "rrb_group_d_telugu", title: "RRB / RRC Group D (Telugu)", category: "RRB & Railways", logoType: "rrb", price: 4999, mrp: 7999, duration: "5 Months" },
  { id: "rrb_alp", title: "RRB ALP", category: "RRB & Railways", logoType: "rrb", price: 6999, mrp: 10999, duration: "5 Months" },
  { id: "rrb_alp_psychometric", title: "RRB ALP Psychometric Test", category: "RRB & Railways", logoType: "rrb", price: 5999, mrp: 8999, duration: "5 Months" },
  { id: "rrb_ntpc_kannada", title: "RRB NTPC (Kannada)", category: "RRB & Railways", logoType: "rrb", price: 5999, mrp: 9999, duration: "5 Months" },

  // UPSC / Civil
  { id: "upsc_cse", title: "UPSC CSE Prelims", category: "UPSC / Civil", logoType: "upsc", price: 24999, mrp: 39999, duration: "12 Months" },
  { id: "upsc_cse_mains", title: "UPSC CSE Mains (Offline)", category: "UPSC / Civil", logoType: "upsc", price: 26999, mrp: 41999, duration: "12 Months" },
  { id: "appsc_group1", title: "APPSC Group-1", category: "UPSC / Civil", logoType: "appsc", price: 14999, mrp: 24999, duration: "9 Months" },
  { id: "tspsc_group1", title: "TSPSC Group-1", category: "UPSC / Civil", logoType: "tspsc", price: 14999, mrp: 24999, duration: "9 Months" },
  { id: "appsc_group3", title: "APPSC Group-3 Panchayat", category: "UPSC / Civil", logoType: "appsc", price: 8999, mrp: 14999, duration: "6 Months" },
  { id: "appsc_group4", title: "APPSC Group-4 Junior Asst", category: "UPSC / Civil", logoType: "appsc", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "tspsc_group3", title: "TSPSC Group-3 Panchayat", category: "UPSC / Civil", logoType: "tspsc", price: 8999, mrp: 14999, duration: "6 Months" },
  { id: "tspsc_group4", title: "TSPSC Group-4 Junior Asst", category: "UPSC / Civil", logoType: "tspsc", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "upsc_csat", title: "UPSC Civil Services CSAT", category: "UPSC / Civil", logoType: "upsc", price: 8999, mrp: 14999, duration: "5 Months" },
  { id: "upsc_epfo_ao", title: "UPSC EPFO EO/AO Exam", category: "UPSC / Civil", logoType: "upsc", price: 7999, mrp: 12999, duration: "5 Months" },
  { id: "upsc_apfc", title: "UPSC APFC Officer", category: "UPSC / Civil", logoType: "upsc", price: 9999, mrp: 15999, duration: "6 Months" },
  { id: "upsc_cds", title: "UPSC Combined Defence (CDS)", category: "UPSC / Civil", logoType: "upsc", price: 8999, mrp: 14999, duration: "6 Months" },
  { id: "upsc_nda", title: "UPSC National Defence (NDA)", category: "UPSC / Civil", logoType: "upsc", price: 7999, mrp: 12999, duration: "6 Months" },
  { id: "appsc_group1_mains", title: "APPSC Group-1 Mains Special", category: "UPSC / Civil", logoType: "appsc", price: 12999, mrp: 19999, duration: "6 Months" },
  { id: "tspsc_group1_mains", title: "TSPSC Group-1 Mains Special", category: "UPSC / Civil", logoType: "tspsc", price: 12999, mrp: 19999, duration: "6 Months" },

  // NEET / JEE
  { id: "neet_ug", title: "NEET UG", category: "NEET / JEE", logoType: "neet", price: 18999, mrp: 29999, duration: "12 Months" },
  { id: "jee_main", title: "JEE Main", category: "NEET / JEE", logoType: "jee", price: 15999, mrp: 24999, duration: "10 Months" },
  { id: "jee_adv", title: "JEE Advanced Focus", category: "NEET / JEE", logoType: "jee", price: 19999, mrp: 29999, duration: "12 Months" },
  { id: "bitsat", title: "BITSAT Comprehensive", category: "NEET / JEE", logoType: "bits", price: 12999, mrp: 19999, duration: "8 Months" },
  { id: "ap_eapcet", title: "AP EAPCET (EAMCET)", category: "NEET / JEE", logoType: "appsc", price: 9999, mrp: 14999, duration: "6 Months" },
  { id: "ts_eapcet", title: "TS EAPCET (EAMCET)", category: "NEET / JEE", logoType: "tspsc", price: 9999, mrp: 14999, duration: "6 Months" },
  { id: "neet_dropper", title: "NEET UG Dropper's Batch", category: "NEET / JEE", logoType: "neet", price: 19999, mrp: 29999, duration: "12 Months" },
  { id: "jee_dropper", title: "JEE Main & Adv Dropper", category: "NEET / JEE", logoType: "jee", price: 17999, mrp: 26999, duration: "12 Months" },
  { id: "ap_eapcet_agri", title: "AP EAPCET Agriculture Focus", category: "NEET / JEE", logoType: "appsc", price: 9999, mrp: 14999, duration: "6 Months" },
  { id: "ts_eapcet_agri", title: "TS EAPCET Agriculture Focus", category: "NEET / JEE", logoType: "tspsc", price: 9999, mrp: 14999, duration: "6 Months" },
  { id: "viteee", title: "VITEEE Engineering Prep", category: "NEET / JEE", logoType: "vit", price: 8999, mrp: 13999, duration: "5 Months" },

  // State Exams
  { id: "appsc_group2", title: "APPSC Group-2 Premium", category: "State Exams", logoType: "appsc", price: 11999, mrp: 19999, duration: "9 Months" },
  { id: "tspsc_group2", title: "TSPSC Group-2 Premium", category: "State Exams", logoType: "tspsc", price: 11999, mrp: 19999, duration: "9 Months" },
  { id: "ap_police", title: "AP Police SI & Constable", category: "State Exams", logoType: "ap_police", price: 6999, mrp: 11999, duration: "6 Months" },
  { id: "ts_police", title: "TS Police SI & Constable", category: "State Exams", logoType: "ts_police", price: 6999, mrp: 11999, duration: "6 Months" },
  { id: "grama_sach", title: "AP Grama Sachivalayam", category: "State Exams", logoType: "sachivalayam", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "ap_hc", title: "AP High Court Assistant", category: "State Exams", logoType: "court", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "ts_hc", title: "TS High Court Assistant", category: "State Exams", logoType: "court", price: 5999, mrp: 9999, duration: "5 Months" },
  { id: "ap_dsc", title: "AP DSC (SGT & School Asst)", category: "State Exams", logoType: "dsc", price: 7999, mrp: 12999, duration: "6 Months" },
  { id: "ts_dsc", title: "TS DSC (SGT & School Asst)", category: "State Exams", logoType: "dsc", price: 7999, mrp: 12999, duration: "6 Months" },
  { id: "ap_police_si", title: "AP Police Sub Inspector (SI)", category: "State Exams", logoType: "ap_police", price: 5999, mrp: 8999, duration: "5 Months" },
  { id: "ap_police_const", title: "AP Police Constable Special", category: "State Exams", logoType: "ap_police", price: 4999, mrp: 7999, duration: "5 Months" },
  { id: "ts_police_si", title: "TS Police Sub Inspector (SI)", category: "State Exams", logoType: "ts_police", price: 5999, mrp: 8999, duration: "5 Months" },
  { id: "ts_police_const", title: "TS Police Constable Special", category: "State Exams", logoType: "ts_police", price: 4999, mrp: 7999, duration: "5 Months" },
  { id: "ap_tet", title: "AP Teacher Eligibility Test", category: "State Exams", logoType: "dsc", price: 4999, mrp: 7999, duration: "4 Months" },
  { id: "ts_tet", title: "TS Teacher Eligibility Test", category: "State Exams", logoType: "dsc", price: 4999, mrp: 7999, duration: "4 Months" },
  { id: "ap_sub_registrar", title: "APPSC Sub Registrar Focus", category: "State Exams", logoType: "appsc", price: 8999, mrp: 14999, duration: "6 Months" }
];

async function seed() {
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    console.error("MONGODB_URI is not defined in .env file.");
    process.exit(1);
  }

  console.log("Connecting to MongoDB...");
  await mongoose.connect(MONGODB_URI);
  console.log("Connected successfully!");

  // Clear existing collections
  console.log("Clearing existing collections...");
  await Course.deleteMany({});
  await Question.deleteMany({});
  console.log("Collections cleared.");

  // Seed Courses
  console.log("Seeding Courses...");
  const FACULTY_NAMES = ["K. Ramakrishna", "M. S. Rao", "V. Prasad", "S. Anand", "Dr. B. Reddy", "P. Kumar"];
  const STATUSES = ["New", "Trending", "Bestseller"];
  const IMAGES = ["/mega_batch_bg.png", "/success_bg.png", "/celebration_bg.png", "/results_bg.png"];

  const coursesToSeed = ALL_EXAMS.map((exam, idx) => {
    const facultyName = FACULTY_NAMES[idx % FACULTY_NAMES.length];
    const status = STATUSES[idx % STATUSES.length];
    const image = IMAGES[idx % IMAGES.length];
    const enrolledCount = Math.floor(150 + ((idx * 37) % 1850));

    return {
      ...exam,
      facultyName,
      status,
      image,
      enrolledCount,
      syllabus: getSyllabusForCategory(exam.category)
    };
  });
  await Course.insertMany(coursesToSeed);
  console.log(`Successfully seeded ${coursesToSeed.length} courses.`);

  // Seed Question Pools
  console.log("Seeding Question Pools...");
  const categories = [
    "Bank & Insurance",
    "SSC Exams",
    "RRB & Railways",
    "UPSC / Civil",
    "NEET / JEE",
    "State Exams"
  ];

  let totalQuestionsCount = 0;
  for (const category of categories) {
    console.log(`Generating question pool for category: ${category}...`);
    const pool = generateQuestionsPool(category);
    const questionsToInsert = pool.map(q => ({
      category,
      section: q.section || (category === "NEET / JEE" ? "Physics" : "Quantitative Aptitude"),
      q: q.q,
      options: q.options,
      correct: q.correct,
      explanation: q.explanation
    }));

    await Question.insertMany(questionsToInsert);
    totalQuestionsCount += questionsToInsert.length;
    console.log(`Seeded ${questionsToInsert.length} questions for category: ${category}`);
  }
  console.log(`Successfully seeded ${totalQuestionsCount} questions total.`);

  // Initialize standard leaderboards for topics
  console.log("Seeding initial leaderboards...");
  const topics = [
    "Simplification & Approximation",
    "Data Interpretation (DI)",
    "Number Series (Missing & Wrong)",
    "Arithmetic Word Problems",
    "Puzzles & Seating Arrangement",
    "Syllogism & Logical Reasoning",
    "Coding-Decoding",
    "Reading Comprehension",
    "Error Spotting & Grammar"
  ];
  
  await Leaderboard.deleteMany({});
  for (const topic of topics) {
    await Leaderboard.create({
      topicName: topic,
      entries: [
        { name: "Rohan Sharma", score: 100, time: "1m 15s" },
        { name: "Divya Reddy", score: 100, time: "1m 32s" },
        { name: "Vikram Singh", score: 80, time: "1m 45s" }
      ]
    });
  }
  console.log(`Seeded ${topics.length} topic leaderboards.`);

  console.log("Database seeding completed successfully!");
  await mongoose.disconnect();
  console.log("Disconnected from MongoDB.");
  process.exit(0);
}

seed().catch(err => {
  console.error("Error seeding database:", err);
  process.exit(1);
});
