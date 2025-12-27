import { createClient } from '@supabase/supabase-js';
import CryptoJS from 'crypto-js';
import dotenv from 'dotenv';

// Load keys from .env file
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// --- CONFIG MUST MATCH APP.JSX EXACTLY ---
const SALT = "MY_WIFE_IS_THE_BEST_FILM_BUFF_123"; 
const SECRET_KEY = "SUPER_SECRET_FAMILY_KEY"; 

// --- YOUR MOVIE LIST (Edit this part!) ---
// Just write normal text here. The script handles the encryption/hashing.
const MOVIES_TO_ADD = [
  // --- ANIMATION / FAMILY ---
  {
    type: 'movie',
    plot: "A group of friends spend 9 hours returning jewelry.",
    title: "The Lord of the Rings",
    accepted: ["lotr", "lord of the rings", "the fellowship of the ring"]
  },
  {
    type: 'movie',
    plot: "A father travels across the ocean to find his disabled son who was kidnapped by a dentist.",
    title: "Finding Nemo",
    accepted: ["finding nemo"]
  },
  {
    type: 'movie',
    plot: "A health code violation teaches a ginger man how to cook.",
    title: "Ratatouille",
    accepted: ["ratatouille"]
  },
  {
    type: 'movie',
    plot: "Girl has to crossdress to save her father from the draft.",
    title: "Mulan",
    accepted: ["mulan"]
  },
  {
    type: 'movie',
    plot: "An ogre learns that layers are important and donkeys can talk.",
    title: "Shrek",
    accepted: ["shrek"]
  },
  {
    type: 'movie',
    plot: "Stockholm Syndrome works: The Musical.",
    title: "Beauty and the Beast",
    accepted: ["beauty and the beast"]
  },
  {
    type: 'movie',
    plot: "Depressed widowed father teams up with mentally challenged woman to find disabled son.",
    title: "Finding Nemo",
    accepted: ["finding nemo"] // Yes, a variant!
  },
  
  // --- SCI-FI / FANTASY ---
  {
    type: 'movie',
    plot: "A guy takes drugs from a stranger and starts fighting calculators.",
    title: "The Matrix",
    accepted: ["the matrix", "matrix"]
  },
  {
    type: 'movie',
    plot: "A agricultural worker finds out his dad is a famous manager and loses a hand over it.",
    title: "The Empire Strikes Back",
    accepted: ["empire strikes back", "star wars episode 5"]
  },
  {
    type: 'movie',
    plot: "A billionaire creates a metal suit to avoid going to therapy.",
    title: "Iron Man",
    accepted: ["iron man"]
  },
  {
    type: 'movie',
    plot: "Teenager complicates his parents' dating life to save his own existence.",
    title: "Back to the Future",
    accepted: ["back to the future"]
  },
  {
    type: 'movie',
    plot: "A 100-year-old man stalks a high school student and sparkles.",
    title: "Twilight",
    accepted: ["twilight"]
  },
  {
    type: 'movie',
    plot: "Space trucker and his pet fight a walking carpet.",
    title: "Star Wars",
    accepted: ["star wars", "a new hope"]
  },
  {
    type: 'movie',
    plot: "Paraplegic marine betrays his race for a blue girl.",
    title: "Avatar",
    accepted: ["avatar"]
  },
  {
    type: 'movie',
    plot: "Local man ruins everything by opening a box he was told not to open.",
    title: "Raiders of the Lost Ark",
    accepted: ["indiana jones", "raiders of the lost ark"]
  },

  // --- DRAMA / THRILLER ---
  {
    type: 'movie',
    plot: "Rich girl lets poor guy freeze to death because she won't share the door.",
    title: "Titanic",
    accepted: ["titanic"]
  },
  {
    type: 'movie',
    plot: "Man creates a social network to stalk his ex, gets sued by everyone.",
    title: "The Social Network",
    accepted: ["the social network", "social network"]
  },
  {
    type: 'movie',
    plot: "An insomniac starts a fight club to bond with other sweaty men.",
    title: "Fight Club",
    accepted: ["fight club"]
  },
  {
    type: 'movie',
    plot: "A man recounts his life of accidentally participating in major historical events while eating chocolates.",
    title: "Forrest Gump",
    accepted: ["forrest gump"]
  },
  {
    type: 'movie',
    plot: "Banker plays 20 years of geology to escape prison.",
    title: "The Shawshank Redemption",
    accepted: ["shawshank redemption", "the shawshank redemption"]
  },
  {
    type: 'movie',
    plot: "Math genius gets ignored by the government until they need him to break a machine.",
    title: "The Imitation Game",
    accepted: ["the imitation game", "imitation game"]
  },
  {
    type: 'movie',
    plot: "Two cowboys eat pudding and fall in love on a mountain.",
    title: "Brokeback Mountain",
    accepted: ["brokeback mountain"]
  },

  // --- HORROR / THRILLER ---
  {
    type: 'movie',
    plot: "Family moves into a hotel, dad gets cabin fever and tries to prune the family tree.",
    title: "The Shining",
    accepted: ["the shining", "shining"]
  },
  {
    type: 'movie',
    plot: "A quiet town is terrorized by a large fish.",
    title: "Jaws",
    accepted: ["jaws"]
  },
  {
    type: 'movie',
    plot: "Woman is gaslit by a cult into becoming a queen.",
    title: "Midsommar",
    accepted: ["midsommar"]
  },
  {
    type: 'movie',
    plot: "A doctor eats his patients with fava beans.",
    title: "The Silence of the Lambs",
    accepted: ["silence of the lambs", "the silence of the lambs"]
  },
  {
    type: 'movie',
    plot: "A videographer goes to great lengths to get the perfect shot of a nightcrawler.",
    title: "Nightcrawler",
    accepted: ["nightcrawler"]
  },

  // --- COMEDY ---
  {
    type: 'movie',
    plot: "Three men lose a baby and their memories in Las Vegas.",
    title: "The Hangover",
    accepted: ["the hangover", "hangover"]
  },
  {
    type: 'movie',
    plot: "Plastic doll has an existential crisis and goes to the real world.",
    title: "Barbie",
    accepted: ["barbie"]
  },
  {
    type: 'movie',
    plot: "News team fights rival news team in a street brawl.",
    title: "Anchorman",
    accepted: ["anchorman"]
  },
  {
    type: 'movie',
    plot: "Fake policeman eventually becomes real policeman.",
    title: "Superbad",
    accepted: ["superbad"] // Wait, this is actually McLovin. Correct plot: "High schoolers try to buy alcohol for a party."
  },
  {
    type: 'movie',
    plot: "High school students try to buy alcohol for a party and end up with two cops.",
    title: "Superbad",
    accepted: ["superbad"]
  },
  {
    type: 'movie',
    plot: "A man wears a mask to get his girlfriend back from a guy who looks like a thumb.",
    title: "Deadpool",
    accepted: ["deadpool"]
  },

  // --- FILM BUFF CLASSICS ---
  {
    type: 'movie',
    plot: "Two hitmen discuss the metric system before work.",
    title: "Pulp Fiction",
    accepted: ["pulp fiction"]
  },
  {
    type: 'movie',
    plot: "A photographer breaks his leg and spies on his neighbors.",
    title: "Rear Window",
    accepted: ["rear window"]
  },
  {
    type: 'movie',
    plot: "A man tries to leave a reality TV show he didn't know he was in.",
    title: "The Truman Show",
    accepted: ["the truman show", "truman show"]
  },
  {
    type: 'movie',
    plot: "Teenager travels through time to sleep with his mom? No, wait, to stop her.",
    title: "Back to the Future",
    accepted: ["back to the future"]
  },
  {
    type: 'movie',
    plot: "Retired hitman gets angry because someone killed his dog.",
    title: "John Wick",
    accepted: ["john wick"]
  },
  {
    type: 'movie',
    plot: "A jury argues in a hot room for 90 minutes.",
    title: "12 Angry Men",
    accepted: ["12 angry men"]
  },
  {
    type: 'movie',
    plot: "Man seeks rug that really tied the room together.",
    title: "The Big Lebowski",
    accepted: ["the big lebowski", "big lebowski"]
  },
  {
    type: 'movie',
    plot: "Magicians rob banks.",
    title: "Now You See Me",
    accepted: ["now you see me"]
  },
  {
    type: 'movie',
    plot: "A lawyer defends a blonde girl who likes pink.",
    title: "Legally Blonde",
    accepted: ["legally blonde"]
  },
  {
    type: 'movie',
    plot: "Girl moves to city, gets job at magazine, wears boots.",
    title: "The Devil Wears Prada",
    accepted: ["the devil wears prada", "devil wears prada"]
  },
  {
    type: 'movie',
    plot: "Immigrant family runs a laundromat and fights nihilism with bagels.",
    title: "Everything Everywhere All At Once",
    accepted: ["everything everywhere all at once", "eeaao"]
  },
  {
    type: 'movie',
    plot: "Jazz drummer gets yelled at by bald teacher.",
    title: "Whiplash",
    accepted: ["whiplash"]
  },
  {
    type: 'movie',
    plot: "Couple breaks up and erases each other from their memories.",
    title: "Eternal Sunshine of the Spotless Mind",
    accepted: ["eternal sunshine of the spotless mind", "eternal sunshine"]
  },
  {
    type: 'movie',
    plot: "Group of students get detention and realize they are stereotypes.",
    title: "The Breakfast Club",
    accepted: ["the breakfast club", "breakfast club"]
  },
  {
    type: 'movie',
    plot: "A man ages backwards and dates a ballerina.",
    title: "The Curious Case of Benjamin Button",
    accepted: ["benjamin button", "the curious case of benjamin button"]
  },
  {
    type: 'tv',
    plot: "Paper company employees hate their jobs but love pranks.",
    title: "The Office",
    accepted: ["the office"]
  },
  {
    type: 'tv',
    plot: "Six friends sit in a coffee shop for 10 years.",
    title: "Friends",
    accepted: ["friends"]
  },
  {
    type: 'tv',
    plot: "Rich family loses everything and has to live in a motel.",
    title: "Schitt's Creek",
    accepted: ["schitts creek", "schitt's creek"]
  },
  {
    type: 'tv',
    plot: "Football coach is hired to manage a soccer team despite knowing nothing about the sport.",
    title: "Ted Lasso",
    accepted: ["ted lasso"]
  }
];

// --- THE LOGIC ---

const hashAnswer = (text) => {
  // We automatically Lowercase everything here so the game is NOT case sensitive
  const normalized = text.toLowerCase().replace(/[^a-z0-9]/g, '');
  return CryptoJS.SHA256(normalized + SALT).toString();
};

const uploadMovies = async () => {
  console.log(`\n🍿 Preparing to upload ${MOVIES_TO_ADD.length} items...`);

  const formattedData = MOVIES_TO_ADD.map(item => {
    // 1. Encrypt Title (for the reveal)
    const encryptedTitle = CryptoJS.AES.encrypt(item.title, SECRET_KEY).toString();
    
    // 2. Hash Variations (for the guessing)
    const hashes = item.accepted.map(ans => hashAnswer(ans));

    return {
      type: item.type,
      plot: item.plot,
      encrypted_title: encryptedTitle,
      accepted_hashes: hashes
    };
  });

  // 3. Send to Supabase
  const { data, error } = await supabase
    .from('questions')
    .insert(formattedData)
    .select();

  if (error) {
    console.error("❌ Error uploading:", error.message);
  } else {
    console.log("✅ Success! Added items:");
    data.forEach(d => console.log(`   - ID ${d.id}: ${d.plot.substring(0, 30)}...`));
  }
};

uploadMovies();