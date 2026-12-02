//EDITAR y BORRAR con PUT y DELETE

const resultado = document.querySelector("#resultado");
const lista = document.querySelector("#lista");
const campoNombre = document.querySelector("#nombre");
const campoId= document.querySelector("#id");
const botonPrestar = document.querySelector("#prestar");
const botonBorrar = document.querySelector("#borrar");

function limpiarLista(){
    const items = lista.querySelectorAll("li");
    for(const i of items){
        i.remove();
    }
}
async function cargarLista() {
    try{
        const respuesta = await fetch("/api/portatiles.php"); //Uso un GET por defecto
        //Primero el JSON y después ok: si algo falla, portatiles.php manda
        //{error: "...."} con el motivo del fallo, y eso es lo que mostramos.
        const datos = await respuesta.json();
        if(!respuesta.ok){
            throw new Error(datos.error);
        }
//Lo primero es vaciar la lista anterior, si es que había algo
        limpiarLista();
//Cargamos los elemento suqe hay en la BBDD

        for(const portatil of datos){
            const li = document.createElement("li");
            li.textContent = `${portatil.id} - ${portatil.codigo} -  ${portatil.modelo} - ${portatil.estado}`;
            lista.append(li);
        }
    }catch(error){
        resultado.textContent = `No se ha podido cargar la lista. ${error.message}`;
    }
    
}
cargarLista();

//Vamos ap restar un PC con PUT
async function prestar() {
    //Comprobar que los campos vienen correctos

    //Ya hacemos el cambio en la BBDD
    const cambios = {estado: "prestado", prestado_a: campoNombre.value};
    try{
        const respuesta = await fetch(`/api/portatiles.php?id=${campoId.value}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json"},
            body: JSON.stringify(cambios),
        });

        //Se lee el JSON antes de mirar ok: si algo falla, portatiles.php manda el error
        const datos = await respuesta.json();//Comprobamos que nos ha contestado el servidor de estos cambios
        if(!respuesta.ok){
            throw new Error(datos.error);
        }
        //Mostramos los datos de la BBDD,  NO los de mi formulario
        resultado.textContent = `${datos.codigo} prestado a ${datos.prestado_a}`;
        cargarLista();
    }catch(error){
        resultado.textContent = error.message;
    } 
}

botonPrestar.addEventListener("click", prestar);

//Vamos a BORRAR un elemento con DELETE

async function borrar() {
    //Cuando voy a eliminar algo de la BBDD tengo que pedir confirmación
    if(!confirm(`¿Borrar el portátil ${campoId.value}`)){
        return;
    }
    try{
        const respuesta = await fetch(`/api/portatiles.php?id=${campoId.value}`,{
            method: "DELETE",
        })
        const datos = await respuesta.json();
        if(!respuesta.ok){
            throw new Error(datos.error);
        }
        resultado.textContent = datos.mensaje;
        cargarLista();
    }catch(error){
        resultado.textContent = error.message;
    }
}
botonBorrar.addEventListener("click", borrar);
