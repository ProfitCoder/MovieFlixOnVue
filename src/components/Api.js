//API
const urlBase = "https://www.omdbapi.com/?apikey=c98422f3";

export let api = `${urlBase}&type=movie`;

export function cambiarTipo(tipo) {
    api = `${urlBase}&type=${encodeURIComponent(tipo)}`;
}
