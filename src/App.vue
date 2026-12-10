<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { api, cambiarTipo } from "./components/Api.js";
import imgReserva from "./assets/PosterError.png";
import icono from "./assets/IconoWeb.png";
import "./css/style.css";

const titulo = ref("");
const tipo = ref("movie");
const peliculas = ref([]);
const detalles = ref(null);

let pagina = 2;
let cargando = false;
let quedanPeliculas = false;

function buscarPeli() {
    peliculas.value = [];
    pagina = 2;
    quedanPeliculas = false;

    const consulta = titulo.value.trim();
    if (consulta === "") {
        return;
    }

    const url = api;

    fetch(`${url}&s=${encodeURIComponent(consulta)}`)
        .then(respuesta => respuesta.json())
        .then(data => {
            if (titulo.value.trim() !== consulta || api !== url) {
                return;
            }

            peliculas.value = data.Search || [];
            quedanPeliculas = peliculas.value.length < Number(data.totalResults);
        })
        .catch(console.error);
}

function cambiarFiltro() {
    cambiarTipo(tipo.value);
    buscarPeli();
}

function mostarRestoPelis() {
    const cercaDelFinal =
        window.innerHeight + window.scrollY >= document.body.scrollHeight - 100;

    if (!cercaDelFinal || cargando || !quedanPeliculas || pagina > 100) {
        return;
    }

    const consulta = titulo.value.trim();
    const url = api;
    cargando = true;

    fetch(`${url}&s=${encodeURIComponent(consulta)}&page=${pagina}`)
        .then(respuesta => respuesta.json())
        .then(data => {
            if (titulo.value.trim() !== consulta || api !== url) {
                return;
            }

            if (!data.Search || data.Search.length === 0) {
                quedanPeliculas = false;
                return;
            }

            peliculas.value.push(...data.Search);
            pagina++;
            quedanPeliculas = peliculas.value.length < Number(data.totalResults);
        })
        .catch(console.error)
        .finally(() => {
            cargando = false;
        });
}

function mostrarDetallesClick(moviesInfo) {
    fetch(`${api}&i=${encodeURIComponent(moviesInfo)}&plot=full`)
        .then(respuesta => respuesta.json())
        .then(data => {
            if (data.Response === "True") {
                detalles.value = data;
            }
        })
        .catch(console.error);
}

function obtenerPoster(poster) {
    if (!poster || poster === "N/A") {
        return imgReserva;
    }

    return poster;
}

function ponerImagenReserva(evento) {
    if (evento.target.getAttribute("src") !== imgReserva) {
        evento.target.src = imgReserva;
    }
}

onMounted(() => {
    window.addEventListener("scroll", mostarRestoPelis);
});

onUnmounted(() => {
    window.removeEventListener("scroll", mostarRestoPelis);
});
</script>

<template>
    <header>
        <h1>
            <img :src="icono" alt="MovieFlix">
            <span>Welcome to <strong>MovieFlix</strong></span>
        </h1>
    </header>

    <main>
        <input
            id="titulo"
            :value="titulo"
            type="search"
            placeholder="Busca una película…"
            @input="titulo = $event.target.value; buscarPeli()"
        >

        <label for="tipo">Tipo de contenido</label>
        <select id="tipo" v-model="tipo" @change="cambiarFiltro">
            <option value="movie">Películas</option>
            <option value="series">Series</option>
        </select>

        <section id="resultados" aria-label="Resultados de búsqueda">
            <div
                v-for="peli in peliculas"
                :key="peli.imdbID"
                @click="mostrarDetallesClick(peli.imdbID)"
            >
                <img
                    :src="obtenerPoster(peli.Poster)"
                    :alt="peli.Title"
                    @error="ponerImagenReserva"
                >
                <p>{{ peli.Title }}</p>
                <p>{{ peli.Year }}</p>
            </div>
        </section>
    </main>

    <footer>
        <p>©ProfitCoder</p>
    </footer>

    <div v-if="detalles" class="fondo-detalles" @click.self="detalles = null">
        <div class="detalles-pelicula">
            <img
                :src="obtenerPoster(detalles.Poster)"
                :alt="'Póster de ' + detalles.Title"
                @error="ponerImagenReserva"
            >
            <h2>{{ detalles.Title }}</h2>
            <p>Actores: {{ detalles.Actors }}</p>
            <p>
                Puntuación:
                {{ detalles.Ratings && detalles.Ratings.length
                    ? detalles.Ratings[0].Value
                    : detalles.imdbRating }}
            </p>
            <p>Taquilla: {{ detalles.BoxOffice || "N/D" }}</p>
            <p>Detalles: {{ detalles.Plot }}</p>
        </div>
    </div>
</template>

<style>
#app {
    display: flex;
    flex: 1;
    flex-direction: column;
}

#resultados > div {
    cursor: pointer;
}
</style>