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
const campoNumero = document.querySelector("#numero");
const tabla = document.querySelector("#tablaCombates");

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
        console.log(posibles);
        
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
function jugarRonda(evento){//SIN TERMINAR LAS COMPROBACIONES Y DIBUJO DE MATERIAL
    evento.preventDefault();

    //Que está marcado un radio button
    const marcado = document.querySelector('input[name="eleccion"]:checked');
    const jugada = marcado.value; //O pares o nones
    const numero = Number(campoNumero.value);
    
    const numeroOponente = Math.floor(Math.random() * 5) + 1;//Número aleatorio entre 1 y 5
    const suma = numero + numeroOponente;
    let paridad = "";
    if(suma% 2 === 0){
        paridad = "pares";
    }else{
        paridad = "nones";
    }
    //Vemos si el jugador ha acertado
    if(paridad === jugada){
        rondasJugador++;
        alert("Gana el jugador");
    }else{
        rondasOponente++;
        alert("Gana el oponente :(");
    }
}

//Vamos a definir el botón del formulario
formRonda.addEventListener("submit", jugarRonda);

async function cargarHistorial() {
    try {
        const respuesta = await fetch("/api/torneo/combates.php");
        const datos = await respuesta.json();
        if(!respuesta.ok){
            throw new Error(datos.error);
        }
        //Borramos la tabla lo que tenía de antes
        for(const fila of tabla.querySelectorAll("tr")){
            fila.remove();
        }
        for(const combate of datos){
            const fila = document.createElement("tr");
            const fecha = document.createElement("td");
            fecha.textContent = combate.fecha;
            const celdaJugador = document.createElement("td");
            celdaJugador.textContent = combate.jugador;
            const celdaOponente = document.createElement("td");
            celdaOponente.textContent = combate.oponente;
            const celdaGanador = document.createElement("td");
            celdaGanador.textContent = combate.ganador;
            const celdaRevancha = document.createElement("td");
            const botonRevancha = document.createElement("button");
            botonRevancha.textContent = "Revancha";
            botonRevancha.classList.add("revancha");
            botonRevancha.addEventListener("click", revancha);
        }
    } catch (error) {
        
    }
}