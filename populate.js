import { createClient } from '@supabase/supabase-js';
import CryptoJS from 'crypto-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
// IMPORTANT: Use the SERVICE_KEY for writing data (bypassing RLS)
const supabaseKey = process.env.SUPABASE_SERVICE_KEY; 
const supabase = createClient(supabaseUrl, supabaseKey);

// --- SECURITY CONFIG (MUST MATCH APP.JSX) ---
const SALT = "MY_WIFE_IS_THE_BEST_FILM_BUFF_123"; 
const SECRET_KEY = "SUPER_SECRET_FAMILY_KEY"; 

// --- HELPER: Get Date string for X days from now ---
const getFutureDate = (daysToAdd) => {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  return date.toISOString().split('T')[0];
};

// ==========================================
// 1. YOUR EXISTING LIST (Endless Mode)
// ==========================================
const EXISTING_MOVIES = [
  { type: 'movie', plot: "A group of friends spend 9 hours returning jewelry.", title: "The Lord of the Rings", accepted: ["lotr", "lord of the rings", "the fellowship of the ring"] },
  { type: 'movie', plot: "A father travels across the ocean to find his disabled son who was kidnapped by a dentist.", title: "Finding Nemo", accepted: ["finding nemo"] },
  { type: 'movie', plot: "A health code violation teaches a ginger man how to cook.", title: "Ratatouille", accepted: ["ratatouille"] },
  { type: 'movie', plot: "Girl has to crossdress to save her father from the draft.", title: "Mulan", accepted: ["mulan"] },
  { type: 'movie', plot: "An ogre learns that layers are important and donkeys can talk.", title: "Shrek", accepted: ["shrek"] },
  { type: 'movie', plot: "Stockholm Syndrome works: The Musical.", title: "Beauty and the Beast", accepted: ["beauty and the beast"] },
  { type: 'movie', plot: "Depressed widowed father teams up with mentally challenged woman to find disabled son.", title: "Finding Nemo", accepted: ["finding nemo"] },
  { type: 'movie', plot: "A guy takes drugs from a stranger and starts fighting calculators.", title: "The Matrix", accepted: ["the matrix", "matrix"] },
  { type: 'movie', plot: "A agricultural worker finds out his dad is a famous manager and loses a hand over it.", title: "The Empire Strikes Back", accepted: ["empire strikes back", "star wars episode 5"] },
  { type: 'movie', plot: "A billionaire creates a metal suit to avoid going to therapy.", title: "Iron Man", accepted: ["iron man"] },
  { type: 'movie', plot: "Teenager complicates his parents' dating life to save his own existence.", title: "Back to the Future", accepted: ["back to the future"] },
  { type: 'movie', plot: "A 100-year-old man stalks a high school student and sparkles.", title: "Twilight", accepted: ["twilight"] },
  { type: 'movie', plot: "Space trucker and his pet fight a walking carpet.", title: "Star Wars", accepted: ["star wars", "a new hope"] },
  { type: 'movie', plot: "Paraplegic marine betrays his race for a blue girl.", title: "Avatar", accepted: ["avatar"] },
  { type: 'movie', plot: "Local man ruins everything by opening a box he was told not to open.", title: "Raiders of the Lost Ark", accepted: ["indiana jones", "raiders of the lost ark"] },
  { type: 'movie', plot: "Rich girl lets poor guy freeze to death because she won't share the door.", title: "Titanic", accepted: ["titanic"] },
  { type: 'movie', plot: "Man creates a social network to stalk his ex, gets sued by everyone.", title: "The Social Network", accepted: ["the social network", "social network"] },
  { type: 'movie', plot: "An insomniac starts a fight club to bond with other sweaty men.", title: "Fight Club", accepted: ["fight club"] },
  { type: 'movie', plot: "A man recounts his life of accidentally participating in major historical events while eating chocolates.", title: "Forrest Gump", accepted: ["forrest gump"] },
  { type: 'movie', plot: "Banker plays 20 years of geology to escape prison.", title: "The Shawshank Redemption", accepted: ["shawshank redemption", "the shawshank redemption"] },
  { type: 'movie', plot: "Math genius gets ignored by the government until they need him to break a machine.", title: "The Imitation Game", accepted: ["the imitation game", "imitation game"] },
  { type: 'movie', plot: "Two cowboys eat pudding and fall in love on a mountain.", title: "Brokeback Mountain", accepted: ["brokeback mountain"] },
  { type: 'movie', plot: "Family moves into a hotel, dad gets cabin fever and tries to prune the family tree.", title: "The Shining", accepted: ["the shining", "shining"] },
  { type: 'movie', plot: "A quiet town is terrorized by a large fish.", title: "Jaws", accepted: ["jaws"] },
  { type: 'movie', plot: "Woman is gaslit by a cult into becoming a queen.", title: "Midsommar", accepted: ["midsommar"] },
  { type: 'movie', plot: "A doctor eats his patients with fava beans.", title: "The Silence of the Lambs", accepted: ["silence of the lambs", "the silence of the lambs"] },
  { type: 'movie', plot: "A videographer goes to great lengths to get the perfect shot of a nightcrawler.", title: "Nightcrawler", accepted: ["nightcrawler"] },
  { type: 'movie', plot: "Three men lose a baby and their memories in Las Vegas.", title: "The Hangover", accepted: ["the hangover", "hangover"] },
  { type: 'movie', plot: "Plastic doll has an existential crisis and goes to the real world.", title: "Barbie", accepted: ["barbie"] },
  { type: 'movie', plot: "News team fights rival news team in a street brawl.", title: "Anchorman", accepted: ["anchorman"] },
  { type: 'movie', plot: "High school students try to buy alcohol for a party and end up with two cops.", title: "Superbad", accepted: ["superbad"] },
  { type: 'movie', plot: "A man wears a mask to get his girlfriend back from a guy who looks like a thumb.", title: "Deadpool", accepted: ["deadpool"] },
  { type: 'movie', plot: "Two hitmen discuss the metric system before work.", title: "Pulp Fiction", accepted: ["pulp fiction"] },
  { type: 'movie', plot: "A photographer breaks his leg and spies on his neighbors.", title: "Rear Window", accepted: ["rear window"] },
  { type: 'movie', plot: "A man tries to leave a reality TV show he didn't know he was in.", title: "The Truman Show", accepted: ["the truman show", "truman show"] },
  { type: 'movie', plot: "Retired hitman gets angry because someone killed his dog.", title: "John Wick", accepted: ["john wick"] },
  { type: 'movie', plot: "A jury argues in a hot room for 90 minutes.", title: "12 Angry Men", accepted: ["12 angry men"] },
  { type: 'movie', plot: "Man seeks rug that really tied the room together.", title: "The Big Lebowski", accepted: ["the big lebowski", "big lebowski"] },
  { type: 'movie', plot: "Magicians rob banks.", title: "Now You See Me", accepted: ["now you see me"] },
  { type: 'movie', plot: "A lawyer defends a blonde girl who likes pink.", title: "Legally Blonde", accepted: ["legally blonde"] },
  { type: 'movie', plot: "Girl moves to city, gets job at magazine, wears boots.", title: "The Devil Wears Prada", accepted: ["the devil wears prada", "devil wears prada"] },
  { type: 'movie', plot: "Immigrant family runs a laundromat and fights nihilism with bagels.", title: "Everything Everywhere All At Once", accepted: ["everything everywhere all at once", "eeaao"] },
  { type: 'movie', plot: "Jazz drummer gets yelled at by bald teacher.", title: "Whiplash", accepted: ["whiplash"] },
  { type: 'movie', plot: "Couple breaks up and erases each other from their memories.", title: "Eternal Sunshine of the Spotless Mind", accepted: ["eternal sunshine of the spotless mind", "eternal sunshine"] },
  { type: 'movie', plot: "Group of students get detention and realize they are stereotypes.", title: "The Breakfast Club", accepted: ["the breakfast club", "breakfast club"] },
  { type: 'movie', plot: "A man ages backwards and dates a ballerina.", title: "The Curious Case of Benjamin Button", accepted: ["benjamin button", "the curious case of benjamin button"] },
  { type: 'tv', plot: "Paper company employees hate their jobs but love pranks.", title: "The Office", accepted: ["the office"] },
  { type: 'tv', plot: "Six friends sit in a coffee shop for 10 years.", title: "Friends", accepted: ["friends"] },
  { type: 'tv', plot: "Rich family loses everything and has to live in a motel.", title: "Schitt's Creek", accepted: ["schitts creek", "schitt's creek"] },
  { type: 'tv', plot: "Football coach is hired to manage a soccer team despite knowing nothing about the sport.", title: "Ted Lasso", accepted: ["ted lasso"] }
];

// ==========================================
// 2. NEW ENDLESS MOVIES (50 More)
// ==========================================
const NEW_ENDLESS = [
  { type: 'movie', plot: "A cop comes to LA for a Christmas party and ends up barefoot in an air vent.", title: "Die Hard", accepted: ["die hard"] },
  { type: 'movie', plot: "A kid is left home alone and violently assaults two elderly men.", title: "Home Alone", accepted: ["home alone"] },
  { type: 'movie', plot: "A clown hides in a sewer and bullies children.", title: "It", accepted: ["it", "stephen kings it"] },
  { type: 'movie', plot: "A bus can't slow down or Sandra Bullock gets fired.", title: "Speed", accepted: ["speed"] },
  { type: 'movie', plot: "A janitor is smarter than the MIT students but has anger issues.", title: "Good Will Hunting", accepted: ["good will hunting"] },
  { type: 'movie', plot: "A man plays volleyball with a ball named Wilson.", title: "Cast Away", accepted: ["cast away"] },
  { type: 'movie', plot: "A rat teaches four turtles martial arts in a sewer.", title: "Teenage Mutant Ninja Turtles", accepted: ["tmnt", "teenage mutant ninja turtles"] },
  { type: 'movie', plot: "A team of dream thieves take a nap within a nap within a nap.", title: "Inception", accepted: ["inception"] },
  { type: 'movie', plot: "A Lion gets traumatized by his uncle and runs away to eat bugs.", title: "The Lion King", accepted: ["the lion king", "lion king"] },
  { type: 'movie', plot: "A puppet wants to be a real boy but keeps lying.", title: "Pinocchio", accepted: ["pinocchio"] },
  { type: 'movie', plot: "A rich man dresses as a bat to fight a clown.", title: "The Dark Knight", accepted: ["the dark knight", "batman"] },
  { type: 'movie', plot: "A girl falls down a hole and does drugs with a caterpillar.", title: "Alice in Wonderland", accepted: ["alice in wonderland"] },
  { type: 'movie', plot: "Dinosaurs get loose in a theme park. Again.", title: "Jurassic World", accepted: ["jurassic world"] },
  { type: 'movie', plot: "A dog plays basketball better than middle schoolers.", title: "Air Bud", accepted: ["air bud"] },
  { type: 'movie', plot: "A family hides in a quiet place because sounds kill you.", title: "A Quiet Place", accepted: ["a quiet place"] },
  { type: 'movie', plot: "A man is stuck in an airport terminal for months.", title: "The Terminal", accepted: ["the terminal"] },
  { type: 'movie', plot: "A weatherman lives the same day over and over.", title: "Groundhog Day", accepted: ["groundhog day"] },
  { type: 'movie', plot: "Aliens attack earth and are defeated by water.", title: "Signs", accepted: ["signs"] },
  { type: 'movie', plot: "A robot travels back in time to kill a waitress.", title: "The Terminator", accepted: ["the terminator", "terminator"] },
  { type: 'movie', plot: "A girl gets psychic powers and ruins prom.", title: "Carrie", accepted: ["carrie"] },
  { type: 'movie', plot: "A man puts on a mask and turns into a green cartoon.", title: "The Mask", accepted: ["the mask"] },
  { type: 'movie', plot: "A detective investigates a murder in a town where cartoons live.", title: "Who Framed Roger Rabbit", accepted: ["who framed roger rabbit"] },
  { type: 'movie', plot: "A man loves his computer operating system a little too much.", title: "Her", accepted: ["her"] },
  { type: 'movie', plot: "A boxer punches meat in a freezer.", title: "Rocky", accepted: ["rocky"] },
  { type: 'movie', plot: "A kid finds a golden ticket and watches other kids get maimed.", title: "Charlie and the Chocolate Factory", accepted: ["charlie and the chocolate factory", "willy wonka"] },
  { type: 'movie', plot: "A nanny has a magic umbrella and drugs the children with sugar.", title: "Mary Poppins", accepted: ["mary poppins"] },
  { type: 'movie', plot: "A archaeologist is afraid of snakes.", title: "Indiana Jones", accepted: ["indiana jones", "raiders of the lost ark"] },
  { type: 'movie', plot: "A giant ape falls in love with a blonde woman and climbs a building.", title: "King Kong", accepted: ["king kong"] },
  { type: 'movie', plot: "A tornado transports a girl to a technicolor world.", title: "The Wizard of Oz", accepted: ["the wizard of oz", "wizard of oz"] },
  { type: 'movie', plot: "A man steals a loaf of bread and sings about it for 3 hours.", title: "Les Miserables", accepted: ["les miserables", "les mis"] },
  { type: 'movie', plot: "A woman falls in love with a fish man.", title: "The Shape of Water", accepted: ["the shape of water"] },
  { type: 'movie', plot: "Two guys try to get laid before graduation.", title: "Superbad", accepted: ["superbad"] },
  { type: 'movie', plot: "A group of bridesmaids get food poisoning.", title: "Bridesmaids", accepted: ["bridesmaids"] },
  { type: 'movie', plot: "A man discovers he is the son of a god and has to catch lightning.", title: "Percy Jackson", accepted: ["percy jackson"] },
  { type: 'movie', plot: "Cars drive fast and family is everything.", title: "Fast and Furious", accepted: ["fast and furious", "the fast and the furious"] },
  { type: 'movie', plot: "A scary video tape kills you in 7 days.", title: "The Ring", accepted: ["the ring"] },
  { type: 'movie', plot: "A guy gets trapped in a rock and cuts his arm off.", title: "127 Hours", accepted: ["127 hours"] },
  { type: 'movie', plot: "A hotel owner runs a creepy motel and loves his mother.", title: "Psycho", accepted: ["psycho"] },
  { type: 'movie', plot: "A man talks to a volleyball on an island.", title: "Cast Away", accepted: ["cast away"] },
  { type: 'movie', plot: "A girl joins a singing group and they do rhythmic gymnastics.", title: "Pitch Perfect", accepted: ["pitch perfect"] },
  { type: 'movie', plot: "A failing actor dresses as a woman to get a job.", title: "Tootsie", accepted: ["tootsie"] },
  { type: 'movie', plot: "A high schooler takes a day off and drives a Ferrari.", title: "Ferris Bueller's Day Off", accepted: ["ferris bueller", "ferris buellers day off"] },
  { type: 'movie', plot: "A princess falls in love with a poor guy on a flying carpet.", title: "Aladdin", accepted: ["aladdin"] },
  { type: 'movie', plot: "Toys come alive when you leave the room.", title: "Toy Story", accepted: ["toy story"] },
  { type: 'movie', plot: "A panda learns kung fu.", title: "Kung Fu Panda", accepted: ["kung fu panda"] },
  { type: 'movie', plot: "A man hunts androids in the rain.", title: "Blade Runner", accepted: ["blade runner"] },
  { type: 'movie', plot: "A scientist turns himself into a fly.", title: "The Fly", accepted: ["the fly"] },
  { type: 'movie', plot: "A cheerleader travels to LA to bring it on.", title: "Bring It On", accepted: ["bring it on"] },
  { type: 'movie', plot: "A writer gets held hostage by his biggest fan.", title: "Misery", accepted: ["misery"] }
];

// ==========================================
// 3. DAILY MODE MOVIES (50 Days worth)
// ==========================================
const DAILY_MOVIES = [
  { type: 'movie', plot: "Mob boss makes an offer you can't refuse.", title: "The Godfather", accepted: ["the godfather", "godfather"] },
  { type: 'movie', plot: "Parents turn into pigs and daughter works at a bathhouse.", title: "Spirited Away", accepted: ["spirited away"] },
  { type: 'movie', plot: "Poor family lives in rich family's basement.", title: "Parasite", accepted: ["parasite"] },
  { type: 'movie', plot: "A gladiator defies an emperor.", title: "Gladiator", accepted: ["gladiator"] },
  { type: 'movie', plot: "Two detectives hunt a serial killer using the seven deadly sins.", title: "Se7en", accepted: ["seven", "se7en"] },
  { type: 'movie', plot: "A spaceman travels through a black hole and talks to his daughter through a bookcase.", title: "Interstellar", accepted: ["interstellar"] },
  { type: 'movie', plot: "A pianist survives the Holocaust.", title: "The Pianist", accepted: ["the pianist"] },
  { type: 'movie', plot: "A lawyer fights for his life in a game of death.", title: "Squid Game", accepted: ["squid game"] }, // TV but famous
  { type: 'movie', plot: "A clown turns to a life of crime in Gotham.", title: "Joker", accepted: ["joker"] },
  { type: 'movie', plot: "A man crawls through 500 yards of filth to escape prison.", title: "The Shawshank Redemption", accepted: ["shawshank redemption"] },
  { type: 'movie', plot: "A boy discovers he is a wizard.", title: "Harry Potter", accepted: ["harry potter", "sorcerers stone"] },
  { type: 'movie', plot: "A cyborg is sent back to protect a boy.", title: "Terminator 2", accepted: ["terminator 2", "judgment day"] },
  { type: 'movie', plot: "A parkour expert runs from agents in a simulation.", title: "The Matrix", accepted: ["the matrix"] },
  { type: 'movie', plot: "A man's wife is murdered and he loses his short term memory.", title: "Memento", accepted: ["memento"] },
  { type: 'movie', plot: "A stuttering king learns to speak.", title: "The King's Speech", accepted: ["the kings speech"] },
  { type: 'movie', plot: "A slumdog wins a game show.", title: "Slumdog Millionaire", accepted: ["slumdog millionaire"] },
  { type: 'movie', plot: "A ballet dancer goes insane trying to be perfect.", title: "Black Swan", accepted: ["black swan"] },
  { type: 'movie', plot: "A man fights inside a computer grid.", title: "Tron", accepted: ["tron"] },
  { type: 'movie', plot: "A ghost helps a potter make clay.", title: "Ghost", accepted: ["ghost"] },
  { type: 'movie', plot: "A woman goes to space and everything breaks.", title: "Gravity", accepted: ["gravity"] },
  { type: 'movie', plot: "A monster movie is filmed by amateurs.", title: "Super 8", accepted: ["super 8"] },
  { type: 'movie', plot: "A giant robot saves a boy.", title: "The Iron Giant", accepted: ["the iron giant"] },
  { type: 'movie', plot: "A rat wants to be a chef.", title: "Ratatouille", accepted: ["ratatouille"] },
  { type: 'movie', plot: "A superhero family hides in suburbia.", title: "The Incredibles", accepted: ["the incredibles"] },
  { type: 'movie', plot: "Cars have eyes and talk.", title: "Cars", accepted: ["cars"] },
  { type: 'movie', plot: "A fish loses his memory.", title: "Finding Dory", accepted: ["finding dory"] },
  { type: 'movie', plot: "A princess has ice powers.", title: "Frozen", accepted: ["frozen"] },
  { type: 'movie', plot: "A video game character wants to be a hero.", title: "Wreck-It Ralph", accepted: ["wreck it ralph"] },
  { type: 'movie', plot: "A boy goes to the land of the dead.", title: "Coco", accepted: ["coco"] },
  { type: 'movie', plot: "Emotions live in a girl's head.", title: "Inside Out", accepted: ["inside out"] },
  { type: 'movie', plot: "A rabbit becomes a cop.", title: "Zootopia", accepted: ["zootopia"] },
  { type: 'movie', plot: "A girl sails the ocean to return a heart.", title: "Moana", accepted: ["moana"] },
  { type: 'movie', plot: "A spider-man from another dimension teaches a kid.", title: "Spider-Man: Into the Spider-Verse", accepted: ["spider verse", "into the spider verse"] },
  { type: 'movie', plot: "A toys owner goes to college.", title: "Toy Story 3", accepted: ["toy story 3"] },
  { type: 'movie', plot: "A ogre meets his in-laws.", title: "Shrek 2", accepted: ["shrek 2"] },
  { type: 'movie', plot: "A panda finds his dad.", title: "Kung Fu Panda 3", accepted: ["kung fu panda 3"] },
  { type: 'movie', plot: "A dragon learns to fly.", title: "How to Train Your Dragon", accepted: ["how to train your dragon"] },
  { type: 'movie', plot: "A villain steals the moon.", title: "Despicable Me", accepted: ["despicable me"] },
  { type: 'movie', plot: "A man marries a corpse.", title: "Corpse Bride", accepted: ["corpse bride"] },
  { type: 'movie', plot: "A skeleton kidnaps Santa.", title: "The Nightmare Before Christmas", accepted: ["nightmare before christmas"] },
  { type: 'movie', plot: "A girl enters a door to another world.", title: "Coraline", accepted: ["coraline"] },
  { type: 'movie', plot: "A fox steals chickens.", title: "Fantastic Mr. Fox", accepted: ["fantastic mr fox"] },
  { type: 'movie', plot: "A dog goes to an island of trash.", title: "Isle of Dogs", accepted: ["isle of dogs"] },
  { type: 'movie', plot: "Lego batman is sad.", title: "The Lego Batman Movie", accepted: ["lego batman"] },
  { type: 'movie', plot: "A construction worker finds a piece of resistance.", title: "The Lego Movie", accepted: ["lego movie"] },
  { type: 'movie', plot: "A snail dreams of being fast.", title: "Turbo", accepted: ["turbo"] },
  { type: 'movie', plot: "A baby wears a suit.", title: "The Boss Baby", accepted: ["boss baby"] },
  { type: 'movie', plot: "Birds are angry.", title: "The Angry Birds Movie", accepted: ["angry birds"] },
  { type: 'movie', plot: "Emojis live in a phone.", title: "The Emoji Movie", accepted: ["emoji movie"] },
  { type: 'movie', plot: "Minions search for a boss.", title: "Minions", accepted: ["minions"] }
];

// --- LOGIC ---

const hashAnswer = (text) => {
  const normalized = text.toLowerCase().replace(/[^a-z0-9]/g, '');
  return CryptoJS.SHA256(normalized + SALT).toString();
};

const uploadMovies = async () => {
  console.log(`\n🍿 Preparing to upload...`);

  let allMovies = [];

  // 1. Process Endless Movies (Existing + New)
  const endless = [...EXISTING_MOVIES, ...NEW_ENDLESS];
  endless.forEach(item => {
    allMovies.push({
      ...item,
      play_date: null // Explicitly null for endless
    });
  });

  // 2. Process Daily Movies (Assign Dates)
  // We start from tomorrow (Day 1) so users don't miss today's if they already played
  DAILY_MOVIES.forEach((item, index) => {
    allMovies.push({
      ...item,
      play_date: getFutureDate(index + 1) // Tomorrow, then Day+2, Day+3...
    });
  });

  console.log(`   - Endless Movies: ${endless.length}`);
  console.log(`   - Daily Movies: ${DAILY_MOVIES.length}`);
  console.log(`   - Total to Insert: ${allMovies.length}`);

  const formattedData = allMovies.map(item => {
    // Encrypt Title
    const encryptedTitle = CryptoJS.AES.encrypt(item.title, SECRET_KEY).toString();
    // Hash Variations
    const hashes = item.accepted.map(ans => hashAnswer(ans));

    return {
      type: item.type,
      plot: item.plot,
      encrypted_title: encryptedTitle,
      accepted_hashes: hashes,
      play_date: item.play_date
    };
  });

  // 3. Send to Supabase
  const { data, error } = await supabase
    .from('questions')
    .upsert(formattedData, { onConflict: 'plot' })
    .select();

  if (error) {
    console.error("❌ Error uploading:", error.message);
  } else {
    console.log("✅ Success! Database synced.");
  }
};

uploadMovies();