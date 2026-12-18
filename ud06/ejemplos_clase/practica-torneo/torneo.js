// Torneo de pares o nones
//
// SweetAlert2: la librería de los avisos de la página. Se importa como un
// módulo desde jsDelivr, con la versión fijada. Swal.fire({...}) abre un aviso.
import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11.26.24/+esm";

let jugador = null;
let oponente = null;
let ganador = null;
let idRevancha = 0;
let esRevancha = false;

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
const resultadoTexto = document.querySelector("#resultadoTexto");
const marcador = document.querySelector("#marcador");

//Cargamos paieses en el primer Select
async function cargarPaises() {
    //Primero limpiar el select por si ya tiuene algo
    selectPais.textContent = "";
    const opcion = document.createElement("option");
    opcion.value = "";
    opcion.textContent = "Elige un país";
    selectPais.append(opcion);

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
function jugarRonda(evento){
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
        resultadoTexto.textContent = "Ha ganado el jugador";
    }else{
        rondasOponente++;
        resultadoTexto.textContent = "Ha ganado el oponente";
    }
    marcador.textContent = `Jugador: ${rondasJugador} | Oponente: ${rondasOponente}`;

    formRonda.reset();
    if ( rondasJugador === 2){
        ganador = jugador;
        terminarCombate();
    }else if (rondasOponente === 2){
        ganador = oponente;
        terminarCombate();
    }
}

//Vamos a definir el botón del formulario
formRonda.addEventListener("submit", jugarRonda);

function terminarCombate(){
    alert();//Para darme tiempo a lo que ha pasado, HAY QUE QUITARLO
    formRonda.classList.add("oculto");
    seleccion.classList.remove("oculto");
    combate.classList.add("oculto");
    rondasJugador = 0;
    rondasOponente = 0;
    guardarCombate();
    cargarPaises();//Limpiar los selects
    cargarPersonajes();
}
//Guardará combate sea uno nuevo o una revancha
async function guardarCombate() {
    if(esRevancha){
        console.log(ganador);
        try {
            const respuesta = await fetch(`/api/torneo/combates.php?id=${idRevancha}`,{
                method: "PUT",
                headers:  { "Content-Type": "application/json" },
                body: JSON.stringify({ganador: ganador.nombre})
            });

            const datos = await respuesta.json();
            if(!respuesta.ok){
                throw new Error(datos.error);
            }
            
        } catch (error) {
            Swal.fire({ icon: "error", title: "No se ha podido guardar la revancha", text: error.message });
        }
    }
    else{//Es un combate normal
        try {
            const respuesta = await fetch("/api/torneo/combates.php",{
            method: "POST",
            headers:  { "Content-Type": "application/json" },
            body: JSON.stringify({ jugador: jugador.nombre, oponente: oponente.nombre, ganador: ganador.nombre}),
            });
            const datos = await respuesta.json();
            if(!respuesta.ok){
                throw new Error(datos.error);
            }
        } catch (error) {
            Swal.fire({ icon: "error", title: "No se ha podido guardar el combate", text: error.message });
        }
    }
    //Venga de combate normal o de revancha pinto otra vez la tabla del historial
    cargarHistorial();
}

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
            //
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
            botonRevancha.addEventListener("click", () => revancha(combate));
            celdaRevancha.append(botonRevancha);

            const celdaEliminar = document.createElement("td");
            const botonEliminar = document.createElement("button");
            botonEliminar.textContent = "Eliminar";
            botonEliminar.addEventListener("click", () => eliminarCombate(combate));
            celdaEliminar.append(botonEliminar);

            fila.append(fecha, celdaJugador, celdaOponente, celdaGanador, celdaRevancha, celdaEliminar);
            tabla.append(fila);
        }
    } catch (error) {
        Swal.fire({ icon: "error", title: "No se ha podido cargar el historial", text: error.message });
    }
}
cargarHistorial();

//La función del botón revancha
async function revancha(combate) {
    try {
        //Lo primero es recuperar los persoinajes al completo
        const respuesta = await fetch("/api/torneo/personajes.php");
        const datos = await respuesta.json();
        if(!respuesta.ok){
            throw new Error(datos.error);
        }
        
        jugador = datos.find((p) => p.nombre === combate.jugador);
        oponente = datos.find((p) => p.nombre === combate.oponente);

        mostrarCombate();
        esRevancha = true; 
        idRevancha = combate.id;

    } catch (error) {
        Swal.fire({ icon: "error", title: "No se ha podido cargar la revancha", text: error.message });
    }
}

async function eliminarCombate(combate) {
    const confirmar = await Swal.fire({ icon: "warning", title: "¿Eliminar combate?", text: "Seguro que quieres eliminar este combate?", showCancelButton:true,  confirmButtonText: "Sí, eliminar",cancelButtonText: "Cancelar" });
    if(!confirmar.isConfirmed){
        return;
    }
    try {
        const respuesta = await fetch(`/api/torneo/combates.php?id=${combate.id}`,{
            method: "DELETE"
        })
        const datos = await respuesta.json();
        if(!respuesta.ok){
            throw new Error(datos.error);
        }
        Swal.fire({ icon: "success", title: "Eliminado", text: datos.mensaje });
        cargarHistorial();
    } catch (error) {
        Swal.fire({ icon: "error", title: "No se ha podido eliminar el combate", text: error.message });
    }
}