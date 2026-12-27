import "server-only";
import type { Question } from "@/lib/types";

// Seed questions from the approved demo. Server only: answers must never ship to the browser.
export const QUESTIONS: Question[] = [
  {
    "id": 1,
    "level": "Easy",
    "question": "What is the capital of Odisha?",
    "answer": "Bhubaneswar",
    "wrong": [
      "Cuttack",
      "Puri",
      "Sambalpur"
    ],
    "explanation": "Bhubaneswar replaced Cuttack as the capital after Independence. Its foundation stone was laid in April 1948, and it was designed as a planned city by architect Otto Königsberger.",
    "funFact": "It is nicknamed the Temple City.",
    "source": "https://en.wikipedia.org/wiki/Bhubaneswar",
    "art": "temple"
  },
  {
    "id": 2,
    "level": "Easy",
    "question": "The Sun Temple of Odisha is located at…",
    "answer": "Konark",
    "wrong": [
      "Puri",
      "Gopalpur",
      "Jajpur"
    ],
    "explanation": "The Konark Sun Temple was built in the 13th century as a giant chariot for Surya, the Sun God, with carved wheels and seven horses. It became a UNESCO World Heritage Site in 1984.",
    "funFact": "European sailors called it the Black Pagoda.",
    "source": "https://en.wikipedia.org/wiki/Konark_Sun_Temple",
    "art": "temple"
  },
  {
    "id": 3,
    "level": "Easy",
    "question": "Which is the classical dance of Odisha?",
    "answer": "Odissi",
    "wrong": [
      "Kathak",
      "Kuchipudi",
      "Sattriya"
    ],
    "explanation": "Odissi grew from the temple dances of the maharis and the gotipua tradition. It is known for the three-bend tribhanga pose and flowing torso movements.",
    "funFact": "Kelucharan Mohapatra is a legend of its modern revival.",
    "source": "https://en.wikipedia.org/wiki/Odissi",
    "art": "culture"
  },
  {
    "id": 4,
    "level": "Easy",
    "question": "Which town hosts the famous Rath Yatra of Lord Jagannath?",
    "answer": "Puri",
    "wrong": [
      "Baripada",
      "Koraput",
      "Angul"
    ],
    "explanation": "Every year in the month of Ashadha, Jagannath, Balabhadra and Subhadra travel from the Jagannath Temple to the Gundicha Temple. Devotees pull their three huge chariots by rope.",
    "funFact": "New wooden chariots are built every year.",
    "source": "https://en.wikipedia.org/wiki/Ratha_Yatra_(Puri)",
    "art": "culture"
  },
  {
    "id": 5,
    "level": "Easy",
    "question": "Odisha Day (Utkal Divas) is celebrated on…",
    "answer": "1 April",
    "wrong": [
      "15 August",
      "5 March",
      "26 January"
    ],
    "explanation": "Odisha became a separate province on 1 April 1936 after a long movement to unite Odia-speaking areas. Leaders such as Madhusudan Das and the Utkal Sammilani drove it.",
    "funFact": "The day is also called Utkal Divas.",
    "source": "https://en.wikipedia.org/wiki/Utkala_Dibasa",
    "art": "history"
  },
  {
    "id": 6,
    "level": "Easy",
    "question": "Which large brackish lagoon lies in Odisha?",
    "answer": "Chilika",
    "wrong": [
      "Vembanad",
      "Pulicat",
      "Loktak"
    ],
    "explanation": "Chilika spreads across Puri, Khordha and Ganjam and is India’s largest brackish water lagoon. Fresh river water mixes with the sea, supporting rich fish and bird life. It became a Ramsar site in 1981.",
    "funFact": "Irrawaddy dolphins live here.",
    "source": "https://en.wikipedia.org/wiki/Chilika_Lake",
    "art": "water"
  },
  {
    "id": 7,
    "level": "Easy",
    "question": "Who is the Chief Minister of Odisha (December 2026)?",
    "answer": "Mohan Charan Majhi",
    "wrong": [
      "Naveen Patnaik",
      "Pravati Parida",
      "Dharmendra Pradhan"
    ],
    "explanation": "Mohan Charan Majhi of the BJP took office on 12 June 2024. He represents Keonjhar in the Assembly.",
    "funFact": "His government followed 24 years under Naveen Patnaik.",
    "source": "https://en.wikipedia.org/wiki/Mohan_Charan_Majhi",
    "art": "news"
  },
  {
    "id": 8,
    "level": "Medium",
    "question": "The Hirakud Dam is built across which river?",
    "answer": "Mahanadi",
    "wrong": [
      "Brahmani",
      "Baitarani",
      "Rushikulya"
    ],
    "explanation": "Hirakud Dam stands on the Mahanadi near Sambalpur and was inaugurated in 1957. It helps with flood control, irrigation and hydroelectric power.",
    "funFact": "It is among the world’s longest earthen dams.",
    "source": "https://en.wikipedia.org/wiki/Hirakud_Dam",
    "art": "dam"
  },
  {
    "id": 9,
    "level": "Medium",
    "question": "Which is the highest peak of Odisha?",
    "answer": "Deomali",
    "wrong": [
      "Mahendragiri",
      "Meghasani",
      "Malayagiri"
    ],
    "explanation": "Deomali, in the Eastern Ghats of Koraput district, rises to about 1,672 metres. It is a popular spot for trekking and views.",
    "funFact": "Clouds often settle below the summit.",
    "source": "https://en.wikipedia.org/wiki/Deomali",
    "art": "hills"
  },
  {
    "id": 10,
    "level": "Medium",
    "question": "Who was the first Chief Minister of Odisha after Independence?",
    "answer": "Harekrushna Mahatab",
    "wrong": [
      "Nabakrushna Choudhuri",
      "Biju Patnaik",
      "Gopabandhu Das"
    ],
    "explanation": "Harekrushna Mahatab led Odisha’s government at Independence. He was a freedom fighter and historian, linked with the building of the new capital and the Hirakud project.",
    "funFact": "He is called Utkal Keshari.",
    "source": "https://en.wikipedia.org/wiki/Harekrushna_Mahtab",
    "art": "history"
  },
  {
    "id": 11,
    "level": "Medium",
    "question": "Bhitarkanika is best known for its…",
    "answer": "Saltwater crocodiles",
    "wrong": [
      "Snow leopards",
      "Asiatic lions",
      "One-horned rhinos"
    ],
    "explanation": "Bhitarkanika, in Kendrapara district, is a mangrove wetland of creeks and islands. It is a major home of saltwater crocodiles and is a Ramsar site.",
    "funFact": "Gahirmatha beach nearby hosts nesting olive ridley turtles.",
    "source": "https://en.wikipedia.org/wiki/Bhitarkanika_National_Park",
    "art": "water"
  },
  {
    "id": 12,
    "level": "Medium",
    "question": "Current affairs: in November 2026, Odisha signed a friendship agreement with which Japanese prefecture?",
    "answer": "Tottori",
    "wrong": [
      "Okinawa",
      "Hokkaido",
      "Nara"
    ],
    "explanation": "The Odisha government signed a friendship agreement with Japan’s Tottori Prefecture in Bhubaneswar on 11 November 2026.",
    "funFact": "Tottori is famous for its sand dunes.",
    "source": "https://www.gktoday.in/state-current-affairs/odisha/",
    "art": "news"
  },
  {
    "id": 13,
    "level": "Medium",
    "question": "Current affairs: the NIPUN app launched in November 2026 focuses on…",
    "answer": "Foundational learning",
    "wrong": [
      "Crop insurance",
      "Road safety",
      "Tourism booking"
    ],
    "explanation": "The Chief Minister launched the free NIPUN Android app on 12 November 2026. It supports foundational learning, meaning early reading and number skills.",
    "funFact": "The national NIPUN Bharat mission began in 2021.",
    "source": "https://www.theweek.in/wire-updates/national/2026/11/12/odisha-cm-launches-robotic-labs-in-807-schools.html",
    "art": "news"
  },
  {
    "id": 14,
    "level": "Hard",
    "question": "The Hathigumpha inscription is associated with which king?",
    "answer": "Kharavela",
    "wrong": [
      "Ashoka",
      "Anangabhima Deva III",
      "Kapilendra Deva"
    ],
    "explanation": "The Hathigumpha inscription at Udayagiri, near Bhubaneswar, records the reign of King Kharavela, year by year. It is written in the Brahmi script.",
    "funFact": "Hathigumpha means Elephant Cave.",
    "source": "https://en.wikipedia.org/wiki/Hathigumpha_inscription",
    "art": "history"
  },
  {
    "id": 15,
    "level": "Hard",
    "question": "In which year did Odisha become a separate province?",
    "answer": "1936",
    "wrong": [
      "1912",
      "1947",
      "1950"
    ],
    "explanation": "The province of Orissa was formed on 1 April 1936 on a linguistic basis, bringing together Odia-speaking areas. Cuttack was its capital.",
    "funFact": "Sir John Austen Hubback was its first Governor.",
    "source": "https://en.wikipedia.org/wiki/Orissa_Province",
    "art": "history"
  },
  {
    "id": 16,
    "level": "Hard",
    "question": "Who is traditionally credited with building the Konark Sun Temple?",
    "answer": "Narasimhadeva I",
    "wrong": [
      "Anantavarman Chodaganga",
      "Yayati Keshari",
      "Purushottama Deva"
    ],
    "explanation": "Narasimhadeva I of the Eastern Ganga dynasty commissioned the temple in the 13th century. It reflects the peak of Kalinga temple architecture.",
    "funFact": "The wheels are often read as sundials.",
    "source": "https://en.wikipedia.org/wiki/Narasingha_Deva_I",
    "art": "temple"
  },
  {
    "id": 17,
    "level": "Hard",
    "question": "The Paika Rebellion of 1817 was led by…",
    "answer": "Buxi Jagabandhu",
    "wrong": [
      "Veer Surendra Sai",
      "Laxman Nayak",
      "Chakhi Khuntia"
    ],
    "explanation": "In 1817 the Paikas, Khurda’s traditional militia, rose against East India Company rule under Buxi Jagabandhu. Loss of land rights and harsh revenue policies fuelled the anger.",
    "funFact": "It came 40 years before the 1857 revolt.",
    "source": "https://en.wikipedia.org/wiki/Paika_Rebellion",
    "art": "history"
  },
  {
    "id": 18,
    "level": "Hard",
    "question": "Who wrote the Odia novel Chha Mana Atha Guntha?",
    "answer": "Fakir Mohan Senapati",
    "wrong": [
      "Radhanath Ray",
      "Gopinath Mohanty",
      "Madhusudan Das"
    ],
    "explanation": "Fakir Mohan Senapati’s novel follows a greedy landlord who grabs a poor weaver couple’s land. It is a landmark of realism in Odia literature.",
    "funFact": "The title means six acres and thirty-two gunthas.",
    "source": "https://en.wikipedia.org/wiki/Chha_Mana_Atha_Guntha",
    "art": "culture"
  },
  {
    "id": 19,
    "level": "Hard",
    "question": "Current affairs: the 600 MW Upper Indravati pumped storage project cleared in November 2026 is in which district?",
    "answer": "Kalahandi",
    "wrong": [
      "Koraput",
      "Sundargarh",
      "Ganjam"
    ],
    "explanation": "The Cabinet approved the 600 MW Upper Indravati Pumped Storage Project at Ranibahal in Kalahandi on 9 November 2026. Water is pumped uphill when power is spare and released when demand rises.",
    "funFact": "Pumped storage works like a giant water battery.",
    "source": "https://www.gktoday.in/state-current-affairs/odisha/",
    "art": "dam"
  },
  {
    "id": 20,
    "level": "Easy",
    "question": "Which port in Jagatsinghpur district is Odisha's major sea port?",
    "answer": "Paradip",
    "wrong": [
      "Gopalpur",
      "Dhamra",
      "Chandbali"
    ],
    "explanation": "Paradip, at the mouth of the Mahanadi delta on the Bay of Bengal, is one of India's major ports.",
    "funFact": "It handles large volumes of coal and iron ore.",
    "art": "water",
    "source": "https://en.wikipedia.org/wiki/Paradip_Port"
  },
  {
    "id": 21,
    "level": "Easy",
    "question": "Who wrote the song Bande Utkala Janani?",
    "answer": "Laxmikanta Mohapatra",
    "wrong": [
      "Gangadhar Meher",
      "Radhanath Ray",
      "Godabarish Mishra"
    ],
    "explanation": "Bande Utkala Janani, written by Kantakabi Laxmikanta Mohapatra, is the state anthem of Odisha.",
    "funFact": "The poet is known by the title Kantakabi.",
    "art": "culture",
    "source": "https://en.wikipedia.org/wiki/Bande_Utkala_Janani"
  },
  {
    "id": 22,
    "level": "Medium",
    "question": "Simlipal National Park lies mainly in which district?",
    "answer": "Mayurbhanj",
    "wrong": [
      "Keonjhar",
      "Sundargarh",
      "Kandhamal"
    ],
    "explanation": "Simlipal is a tiger reserve and biosphere reserve in Mayurbhanj district, with sal forests and waterfalls.",
    "funFact": "It is known for rare black (melanistic) tigers.",
    "art": "hills",
    "source": "https://en.wikipedia.org/wiki/Simlipal_National_Park"
  },
  {
    "id": 23,
    "level": "Medium",
    "question": "The Rourkela Steel Plant is located in which district?",
    "answer": "Sundargarh",
    "wrong": [
      "Jharsuguda",
      "Angul",
      "Sambalpur"
    ],
    "explanation": "The Rourkela Steel Plant in Sundargarh district was set up with West German collaboration in the 1950s.",
    "funFact": "It was among the first public sector integrated steel plants in India.",
    "art": "dam",
    "source": "https://en.wikipedia.org/wiki/Rourkela_Steel_Plant"
  },
  {
    "id": 24,
    "level": "Medium",
    "question": "Who began the construction of the present Jagannath Temple at Puri?",
    "answer": "Anantavarman Chodaganga Deva",
    "wrong": [
      "Narasimhadeva I",
      "Kapilendra Deva",
      "Yayati Keshari"
    ],
    "explanation": "The present temple was begun in the 12th century by the Eastern Ganga king Anantavarman Chodaganga Deva.",
    "funFact": "Its main tower carries the Nila Chakra, a blue wheel.",
    "art": "temple",
    "source": "https://en.wikipedia.org/wiki/Jagannath_Temple,_Puri"
  },
  {
    "id": 25,
    "level": "Hard",
    "question": "In which year was the Kalinga War fought, according to the usual dating?",
    "answer": "261 BCE",
    "wrong": [
      "326 BCE",
      "185 BCE",
      "78 CE"
    ],
    "explanation": "Emperor Ashoka conquered Kalinga around 261 BCE. The suffering of the war turned him towards Buddhist teaching.",
    "funFact": "Ashoka's edicts survive at Dhauli and Jaugada in Odisha.",
    "art": "history",
    "source": "https://en.wikipedia.org/wiki/Kalinga_War"
  },
  {
    "id": 26,
    "level": "Hard",
    "question": "The Satkosia Gorge is carved by which river?",
    "answer": "Mahanadi",
    "wrong": [
      "Brahmani",
      "Indravati",
      "Vamsadhara"
    ],
    "explanation": "At Satkosia the Mahanadi cuts a long gorge through the Eastern Ghats in Angul and nearby districts.",
    "funFact": "The area is a refuge for gharials.",
    "art": "water",
    "source": "https://en.wikipedia.org/wiki/Satkosia_Tiger_Reserve"
  },
  {
    "id": 27,
    "level": "Easy",
    "question": "The traditional ikat weave of western Odisha is best known as…",
    "answer": "Sambalpuri",
    "wrong": [
      "Pochampally",
      "Patola",
      "Kanjeevaram"
    ],
    "explanation": "Sambalpuri textiles use the bandha tie-and-dye method: threads are dyed in patterns before weaving.",
    "funFact": "Motifs often include the conch, wheel and flower.",
    "art": "culture",
    "source": "https://en.wikipedia.org/wiki/Sambalpuri_sari"
  }
];
