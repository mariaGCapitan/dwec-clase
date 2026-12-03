// Aventura de Super Mario
//
// SweetAlert2: la librería de los avisos de la página. Se importa como un
// módulo desde jsDelivr, con la versión fijada. Swal.fire({...}) abre un aviso.
import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11.26.24/+esm";

const selectTipo = document.querySelector("#tipoPersonaje");
const selectPersonaje = document.querySelector("#seleccionarPersonaje");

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
        const respuesta = await fetch(`api/mario/personajes.php?tipo=${selectTipo.value}`);
        //La API de personajes.php también devuelve errores en JSON
        const datos = await respuesta.json();
        if(!respuesta.ok){
            throw new Error(datos.error);
        }
        for (const personaje of datos){
            const opcion = document.createElement("option");
            opcion.value = personaje.nombre;
            opcion.textContent = personaje.nombre;
        }
    } catch (error) {
        
    }
}