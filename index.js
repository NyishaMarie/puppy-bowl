// === Constants ===
const BASE = "https://fsa-puppy-bowl.herokuapp.com/api";
const COHORT = "/2605-NYISHA"; // Make sure to change this!
const API = BASE + COHORT;


//STATE
// puppies = the entire roster
//selectedPuppy = one currently clicked

let puppies = [];
let selectedPuppy;

// API // fetches the full roster

async function getPuppies() {
    try {
        const response = await fetch(API + "/players");
        const result = await response.json();
        puppies = result.data.players;
        render();
    } catch (e) {
        console.error(e);
    }
}

// API -- get one single puppy for selectedPuppy by id

async function getPuppy(id) {
    try {
        const response = await fetch(API + "/players/"+ id);
        const result = await response.json();
        selectedPuppy = result.data.player;
        render();
    } catch (e) {
        console.error(e);
    }
}

// builds the roster list of all the puppies 
// builds a container div to make the cards clickable
// clicking each card fetches the puppy details


function PuppyListItem (puppy) {
    const $puppy = document.createElement("div");
        $puppy.innerHTML = `
            <img alt="${puppy.name}" src="${puppy.imageUrl}"/>
            <p>${puppy.name}</p>
        `;
    $puppy.addEventListener("click", () => getPuppy(puppy.id));
    return $puppy;
}


function PuppyList () {
    const $list = document.createElement("div");
    $list.replaceChildren(...puppies.map(PuppyListItem));
    return $list;
}

// details -- shows the details for the selected puppy

function SelectedPuppy() {
    if(!selectedPuppy) {
        const $p = document.createElement("p");
        $p.textContent = "Please select a puppy to see their details.";
        return $p;
    }

    const $puppy = document.createElement("section");
    $puppy.innerHTML = `
    <h3>${selectedPuppy.name}</h3>
    <img alt="${selectedPuppy.name}" src="${selectedPuppy.imageUrl}"/>
    <p>ID: ${selectedPuppy.id}</p>
    <p>Breed: ${selectedPuppy.breed}</p>
    <p>Status: ${selectedPuppy.status}</p>
    <p>Team: ${selectedPuppy.team?.name || "Unassigned"}</p>
    <button>Remove from roster</button>
    `;
    const $remove = $puppy.querySelector("button");
    $remove.addEventListener("click", () => removePuppy(selectedPuppy.id));
    return $puppy;
}

// Deletes the puppy with the given ID through the API

async function removePuppy(id) {
    try {
        await fetch(API + "/players/" + id, {
            method: "DELETE",
        });
        selectedPuppy = undefined;
        await getPuppies();
    } catch (e) {
        console.error(e);
    }
}


// Adds the puppy 

async function addPuppy(puppy) {
    try {
        await fetch(API + "/players", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(puppy),
        });
        await getPuppies();
    } catch (e) {
        console.error(e);
    }
}

//form for adding a new puppy to roster

function NewPuppyForm() {
    const $form = document.createElement("form");
    $form.innerHTML=`
        <label>
            Name
            <input name="name" required/>
        </label>
        <label>
            Breed
            <input name="breed" required/>
        </label>
        <label>
            Image URL
            <input name="imageUrl"/>
        </label>
        <button>Add Puppy</button>
        `;
        $form.addEventListener("submit", (event) => {
            event.preventDefault();
            const data=new FormData($form);
            addPuppy({
                name: data.get("name"),
                breed: data.get("breed"),
                imageUrl: data.get("imageUrl"),
            });
        });
        return $form;
}

//RENDER

function render() {
    const $app = document.querySelector("#app");
    $app.innerHTML = `
        <h1>Puppy Bowl</h1>
        <main>
            <section id = "section1">
                <h2>Roster</h2>
                <PuppyList></PuppyList>
                <h3>Add a new puppy</h3>
                <NewPuppyForm></NewPuppyForm>
            </section>
            <section id = "section2">
                <h2>Details</h2>
                <SelectedPuppy></SelectedPuppy>
            </section>
        </main>
    `;
    $app.querySelector("PuppyList").replaceWith(PuppyList());
    $app.querySelector("SelectedPuppy").replaceWith(SelectedPuppy());
    $app.querySelector("NewPuppyForm").replaceWith(NewPuppyForm());
}

getPuppies();



