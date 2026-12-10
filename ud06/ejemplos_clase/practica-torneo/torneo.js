// Torneo de pares o nones
//
// SweetAlert2: la librería de los avisos de la página. Se importa como un
// módulo desde jsDelivr, con la versión fijada. Swal.fire({...}) abre un aviso.
import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11.26.24/+esm";

let jugador = null;
let oponente = null;
let rondasJugador = 0;
let rondasOponente = 0;

const selectPais = document.querySelector("#pais");
const selectPersonaje = document.querySelector("#personaje");
const botonComenzar = document.querySelector("#comenzarCombate");
const imgJugador = document.querySelector("#imgJugador");
const imgOponente = document.querySelector("#imgOponente");
const nombreJugador = document.querySelector("#nombreJugador");
const nombreOponente = document.querySelector("#nombreOponente");
const formRonda = document.querySelector("#ronda");
const seleccion = document.querySelector("#seleccion");
const combate = document.querySelector("#combate");

//Cargamos paieses en el primer Select
async function cargarPaises() {
    try {
        const respuesta = await fetch("/api/torneo/paises.php");
        //La API contesta en JSON también los errores
        const datos = await respuesta.json();
        if(!respuesta.ok){
            throw new Error(datos.error)
        }
        for (const pais of datos){
            const opcion = document.createElement("option");
            opcion.value = pais.id;
            opcion.textContent = pais.nombre;
            selectPais.append(opcion);
        }
    } catch (error) {
         Swal.fire({ icon: "error", title: "No se han podido cargar los países", text: error.message });
    }
}

cargarPaises(); 

//Vamos a cargar Personajes
async function cargarPersonajes() {
    //Lo primero limpio el componente Select
    selectPersonaje.textContent = "";
    const primera = document.createElement("option");
    primera.value = "";
    primera.textContent = "Elige un luchador";
    selectPersonaje.append(primera);

    if(selectPais.value === ""){
        return;
    }
    try{//personajes.php?pais_id=1
        const respuesta = await fetch(`/api/torneo/personajes.php?pais_id=${selectPais.value}`);
        const datos = await respuesta.json();
        if(!respuesta.ok){
            throw new Error(datos.error)
        }
        for (const personaje of datos){
            const opcion = document.createElement("option");
            opcion.value = personaje.id;
            opcion.textContent = personaje.nombre;
            selectPersonaje.append(opcion);
        }
    }
    catch(error){
        Swal.fire({ icon: "error", title: "No se han podido cargar los personajes", text: error.message });
    }
}

//El evento para llamar a cargar personajes depende de selectPais
selectPais.addEventListener("change",cargarPersonajes);

async function comenzarCombate() {
    if(selectPais.value === "" || selectPersonaje.value === ""){
        Swal.fire({ icon: "warning", title: "Falta personaje", text: "Elige un país y un personaje" });
    }

    //Necesitamos todos los personajes del torneo
    try {
        const respuesta = await fetch("/api/torneo/personajes.php");
        const datos = await respuesta.json();
        if(!respuesta.ok){
            throw new Error(datos.error)
        }
        //Necesito el jugador completo
        const idJugador = selectPersonaje.value;
        jugador = datos.find((p) => p.id === Number(idJugador));
        
        //Vamos a escoger uno random menos el que ya hemos escogido
        const posibles = datos.filter((p) => p.id !== Number(idJugador));
        //Me quedo con uno al azar, una posición al azar entre 0 y el tamaño de posibles
        const posicion = Math.floor(Math.random() * posibles.length);
        oponente = posibles[posicion];

        mostrarCombate();

    } catch (error) {
        Swal.fire({ icon: "error", title: "No se ha podido elegir oponente", text: error.message });
    }
}
botonComenzar.addEventListener("click", comenzarCombate);

function mostrarCombate(){
    //Imagen y nombre de los dos
    imgJugador.src = `img/${jugador.imagen}`;
    imgJugador.alt = jugador.nombre;
    nombreJugador.textContent = jugador.nombre;
    imgOponente.src = `img/${oponente.imagen}`;
    imgOponente.alt = oponente.nombre;
    nombreOponente.textContent = oponente.nombre;

    //Mostramos el formulario para la jugada
    formRonda.classList.remove("oculto");
    seleccion.classList.add("oculto");
    combate.classList.remove("oculto");

}
