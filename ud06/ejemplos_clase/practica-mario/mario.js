// Aventura de Super Mario
//
// SweetAlert2: la librería de los avisos de la página. Se importa como un
// módulo desde jsDelivr, con la versión fijada. Swal.fire({...}) abre un aviso.
import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11.26.24/+esm";

const selectTipo = document.querySelector("#tipoPersonaje");
const selectPersonaje = document.querySelector("#seleccionarPersonaje");
const botoAnadir = document.querySelector("#agregarPersonaje");
const equipo = document.querySelector("#personajesSeleccionados");
const tabla = document.querySelector("#tablaAventuras");
const campoMundo = document.querySelector("#nombreMundo");
const formulario = document.querySelector("#aventuraForm");

//Definimos los personajes para cuando se los pedimos la primera vez al servidor ya tenermos  guardados
let personajes = [];
//Vamos a guardar los eheroes y los enemigos que se pueda acceder desde todo mi código
let heroe1 = null;
let heroe2 = null;
let enemigo = null;


//Lo primero pido los tipos a la BBDD y creo una opción por cada uno, siempre la primera será "Escoge un tipo"

async function cargarTipos() {
    try{
        const respuesta = await fetch("/api/mario/tipos.php");
        //LA API contesta en JSON también con los errores: se leen antes de mirar el ok

        const datos = await respuesta.json();
        if(!respuesta.ok){
            throw new Error(datos.error);
        }
        //datos es un array de cadenas: ["Héroe", "Enemigo"];
        for( const tipo of datos){
            const opcion = document.createElement("option");
            opcion.textContent = tipo;
            opcion.value = tipo;
            selectTipo.append(opcion);
        }
    }catch(error){
        Swal.fire({
            icon: "error",
            title: " No se han podido cargar los tipos" ,
            text: error.message
        });
    }
}
cargarTipos();

//Carvamos los personajes que dependen de TIPO
async function cargarPersonajes() {
    //Se vacía el desplegable
    selectPersonaje.textContent = "";
    const primera = document.createElement("option");
    primera.value = "";
    primera.textContent = "Escoge un personaje";
    selectPersonaje.append(primera);

    //Comprobamos que tipo de personaje ha escogido el usuario
    if(selectTipo.value === ""){
        return;
    }
    try {
        const respuesta = await fetch(`/api/mario/personajes.php?tipo=${selectTipo.value}`);
        //La API de personajes.php también devuelve errores en JSON
        const datos = await respuesta.json();
        if(!respuesta.ok){
            throw new Error(datos.error);
        }
        personajes = datos; //Hago una copia de lo que me ha devuelto el servidor pero con ámbito 'global'
        for (const personaje of datos){
            const opcion = document.createElement("option");
            opcion.value = personaje.nombre;
            opcion.textContent = personaje.nombre;
            selectPersonaje.append(opcion);
        }
    } catch (error) {
        Swal.fire({
            icon: "error",
            title: " No se han podido cargar los personajes" ,
            text: error.message
        });
    }
}
selectTipo.addEventListener("change", cargarPersonajes);

//Añadir personajes y mostrar sus tarjetas
function pintarEquipo(){
    equipo.textContent = ""; //Limpio todo lo que contenga el DIV de equipo
    //Necesitamos tener los personajes ya añadidos
    for(const pers of [heroe1, heroe2, enemigo]){
        if(pers === null){
            continue;
        }
        const tarjeta = document.createElement("div");
        tarjeta.classList.add("tarjeta");
        const imagen = document.createElement("img");
        imagen.src = `img/${pers.imagen}`;
        imagen.alt= pers.nombre;

        const nombre = document.createElement("p");
        nombre.textContent = pers.nombre;

        tarjeta.append(imagen, nombre);
        equipo.append(tarjeta);
    }
}

//Tenemnos que añadir los personajes antes de pintarlos
function anadirPersonajes(){
    const nombre = selectPersonaje.value;
    if (nombre === ""){
        Swal.fire({
            icon: "error",
            title: " Falta el personaje" ,
            text: "Elige un personaje primero"
        });
        return;
    }
    
    const personajeAnnadir = personajes.find((p) => p.nombre === nombre);
    if(personajeAnnadir.tipo === "Héroe"){
        //Vamos a ver si tenemos ya héroes almacenados
        if(heroe1 === null){//No hay 1 héroe
            heroe1 = personajeAnnadir;
        }else if(heroe1.nombre === nombre){
            Swal.fire({ icon: "warning", title: "Héroe repetido", text: "Ya está en tu equipo este héroe." });
            return;
        }else if(heroe2 === null){//hay uno, pero falta el 2
            heroe2 = personajeAnnadir;
        }else{//ya están los dos héroes completos
            Swal.fire({ icon: "warning", title: "Equipo completo", text: "Ya hay dos héroes." });
            return;
        }
        
    }else{//Se que es enemigo
        if(enemigo === null){
            enemigo = personajeAnnadir;
        }else{
            Swal.fire({ icon: "warning", title: "Ya ha enemigo", text: "Solo puede haber un enemigo" });
            return;
        }
    }

    pintarEquipo();
}
botoAnadir.addEventListener("click", anadirPersonajes);

//Cargar las aventuras que ya hay en la BBDD
async function cargarAventuras() {
    try {
        const respuesta = await fetch("/api/mario/aventuras.php");
        const datos = await respuesta.json();
        if(!respuesta.ok){
            throw new Error(datos.error);
        }
        for(const fila of tabla.querySelectorAll("tr")){
            fila.remove();
        }
        for(const aventura of datos){
            
            const fila = document.createElement("tr");
            // const id = document.createElement("td");
            // id.textContent = aventura.id;
            const mundo = document.createElement("td");
            mundo.textContent = aventura.nombreMundo;
            const heroes = document.createElement("td");
            heroes.textContent = `${aventura.heroe1} y ${aventura.heroe2}`;
            const enemigo = document.createElement("td");
            enemigo.textContent = aventura.enemigo;

            //Tendremos en cada fila un botón de borrar la aventura
            const celdaBoton = document.createElement("td");
            const boton = document.createElement("button");
            boton.textContent = "Eliminar";
            boton.classList.add("eliminar");
            
            
            //boton.addEventListener("click", eliminarAventura);
            boton.addEventListener("click", () => eliminarAventura(aventura));
            celdaBoton.append(boton);
            fila.append(mundo,heroes,enemigo, celdaBoton);
            tabla.append(fila);
        }

    } catch (error) {
        Swal.fire({
            icon: "error",
            title: " No se han podido cargar las aventuras" ,
            text: error.message
        });
    }
}

cargarAventuras();
async function eliminarAventura(aventura) {
    
    const respuestaBorrar = await Swal.fire({
            icon: "warning",
            title: "¿Eliminar aventura?" ,
            text: `Se eliminará - ${aventura.nombreMundo} con ${aventura.enemigo}`,
            showCancelButton: true,
            confirmButtonText: "Sí, eliminar",
            cancelButtonText: "cancelar",
        });
    if(!respuestaBorrar.isConfirmed){ //Ha pulsado Cancelar
        return;
    }
    try{//aventuras.php?id=3
        const respuesta = await fetch(`/api/mario/aventuras.php?id=${aventura.id}`, 
            {
                method: "DELETE"
            }
        );
        const datos = await respuesta.json();
        if(!respuesta.ok){
            throw new Error(datos.error);
        }
        Swal.fire({
            icon: "success",
            title: "Aventura Eliminada" ,
            text: datos.mensaje,
        });
        cargarAventuras();//Repintar las aventuras que hay en la BBDD, que hay una menos
    }catch(error){
        Swal.fire({
            icon: "error",
            title: "No se han podido eliminar la aventura" ,
            text: error.message
        });
    }
}

//Vamos a iniciar una nueva aventura, guardar los datos del formulario en la BBDD
async function iniciarAvertura(evento) {
    evento.preventDefault();
    if(campoMundo.value.length < 5){
        Swal.fire({
            icon: "error",
            title: "Nombre demasiado corto" ,
            text: "El nombre del mundo tiene que ser de al menos 5 caracteres",
        });
        return;
    }
    if(heroe1=== null || heroe2 === null || enemigo === null){
        Swal.fire({
            icon: "error",
            title: "Aventura incompleta" ,
            text: "Debes añadir 2 héroes y un enemigo",
        });
        return;
    }
    //Vamos a construir el BODY de la petición, los datos que quiero enviar a mi servidor
    const aventura = {
        nombreMundo: campoMundo.value,
        heroe1: heroe1.nombre,
        heroe2: heroe2.nombre,
        enemigo: enemigo.nombre,
    };
    try {
        const respuesta = await fetch("/api/mario/aventuras.php",{
            method: "POST",
            headers:  { "Content-Type": "application/json" },
            body: JSON.stringify(aventura),
        });
        const datos = await respuesta.json();
        if(!respuesta.ok){
            throw new Error(datos.error);
        }
        Swal.fire({
            icon: "success",
            title: "Aventura guardada!" ,
            text: `${datos.nombreMundo}: ${datos.heroe1} y ${datos.heroe2} contra ${datos.enemigo}`,
        });
        cargarAventuras();

    //Dejar todo como al principio y repintamos
        formulario.reset();
        cargarPersonajes();
        heroe1 = null;
        heroe2 = null;
        enemigo = null;
        pintarEquipo();

    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "No se han podido cargar guarda la aventura" ,
            text: error.message
        });
    }


}
formulario.addEventListener("submit", iniciarAvertura);