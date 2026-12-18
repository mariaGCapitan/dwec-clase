/*
  Ejemplo 02 · Tipos
  Se escribe y se ejecuta en https://www.typescriptlang.org/es/play/
  El Playground no guarda archivos: el código se copia aquí para conservarlo.
*/
let disponibles = 3;

//arrays
const prestados: string[] = [];
prestados.push("GC-02");
prestados.push("GC-07");

function mostrarTodos(codigos: string []) : void{
    for(const codigo of codigos){
        console.log(`Prestado: ${codigo}`);
    }
}

mostrarTodos(prestados);

const baterias = [80,40,100,20];
const bajas = baterias.filter((b)=> b < 50);

console.log(`Portátiles con poca batería: ${bajas.length}`);

//Errores que no va a permitir TS
disponibles = "cinco";
prestados.push(12);
console.log(ficha(45));