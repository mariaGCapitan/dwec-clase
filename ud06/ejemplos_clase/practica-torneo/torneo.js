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