/*
  Ejemplo 01 · De TypeScript a JavaScript
  Se escribe y se ejecuta en https://www.typescriptlang.org/es/play/
  El Playground no guarda archivos: el código se copia aquí para conservarlo.
*/
const centro = "IES. GC";
console.log(`Portátiles del ${centro}`);

//Función con tipos
function ficha(codigo:string, disponible: boolean): string{
    return disponible ? `${codigo} - disponible` : `${codigo} - prestado`;
}
console.log(ficha("GC-01", true));
console.log(ficha("GC-02", false));
//Nos imaginamos que cometemos un error
console.log(ficha("GC-03", "no"));