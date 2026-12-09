<script setup>

  import { ref } from 'vue';
  import { api, cambiarTipo } from "./components/Api";

  const tipo = document.getElementById("tipo");
  const principal = document.getElementById("resultados");
  const titulo = document.getElementById("titulo");
  const imgReserva = "./src/img/PosterError.png";

  titulo.addEventListener("input",buscarPeli);
  window.addEventListener("scroll",mostarRestoPelis);
  tipo.addEventListener("change", () => {
      cambiarTipo(tipo.value);

      if (titulo.value.trim()) 
      {
          buscarPeli();
      }
  });

  function buscarPeli()
  {
      fetch(api + `&s=${titulo.value}`)
      .then(response => response.json())
      .then(
          data => {

              //Done for cleaning the historial
              const tarjetas = principal.querySelectorAll("div");

              for (const tarjeta of tarjetas) {
                  tarjeta.remove();
              }

              for(const movies of data.Search)
              {
                  const divNow = document.createElement("div");

                  const p = document.createElement("p");
                  const p1 = document.createElement("p");
                  const p2 = document.createElement("img");

                  p2.addEventListener("error", () => {
                      p2.src = imgReserva;
                  });

                  p.textContent = movies.Title;
                  p1.textContent = movies.Year;

                  let siEstaVacio = (movies.Poster != "");
                  let siNoContieneFoto = (movies.Poster != "N/A");

                  if(siNoContieneFoto && siEstaVacio)
                  {
                      p2.src = movies.Poster;
                  }
                  else
                  {
                      p2.src = imgReserva;
                  }

                  divNow.appendChild(p2);
                  divNow.appendChild(p);
                  divNow.appendChild(p1);

                  principal.appendChild(divNow);

                  divNow.addEventListener("click", () => {
                          mostrarDetallesClick(movies.imdbID);
                  });
              }

              //console.log(movies);
          }
      );
  }


  function mostarRestoPelis()
  {
      if(window.innerHeight + window.scrollY >= document.body.offsetHeight - 100)
      {
          const consulta = titulo.value;
          const primeraTarjeta = principal.firstElementChild;

          if (!consulta.trim() || !primeraTarjeta || primeraTarjeta.dataset.cargando) {
              return;
          }

          const pagina = parseInt(primeraTarjeta.dataset.pagina || 2);
          if (pagina > 100) return;

          primeraTarjeta.dataset.cargando = "true";

          fetch(`${api}&s=${encodeURIComponent(consulta)}&page=${pagina}`)
          .then(response => response.json())
          .then(
              data => {

                  if (titulo.value !== consulta || principal.firstElementChild !== primeraTarjeta) 
                  {
                    return;
                  }

                  if (!data.Search || data.Search.length === 0) 
                  {
                    primeraTarjeta.dataset.pagina = "101";
                    return;
                  }

                  for(const movies of data.Search)
                  {
                      
                      const divNow = document.createElement("div");

                      const p = document.createElement("p");
                      const p1 = document.createElement("p");
                      const p2 = document.createElement("img");

                      p2.addEventListener("error", () => {
                          p2.src = imgReserva;
                      });

                      p.textContent = movies.Title;
                      p1.textContent = movies.Year;

                      let siEstaVacio = (movies.Poster != "");
                      let siNoContieneFoto = (movies.Poster != "N/A");

                      if(siNoContieneFoto && siEstaVacio)
                      {
                          p2.src = movies.Poster;
                      }
                      else
                      {
                          p2.src = imgReserva;
                      }
                      

                      divNow.appendChild(p2);
                      divNow.appendChild(p);
                      divNow.appendChild(p1);

                      principal.appendChild(divNow);

                      divNow.addEventListener("click", () => {
                          mostrarDetallesClick(movies.imdbID);
                      });
                  }

                  primeraTarjeta.dataset.pagina = pagina + 1;
              }
          )
          .catch(console.error)
          .finally(() => {
              delete primeraTarjeta.dataset.cargando;
          });
      }
      
  }



  function mostrarDetallesClick(moviesInfo)
  {
      fetch(`${api}&i=${encodeURIComponent(moviesInfo)}&plot=full`)
      .then(response => response.json())
      .then(
          detalles => 
          {
              console.log(detalles);
              const divDetails = document.createElement("div");

              const imagen = document.createElement("img");
              const nombre = document.createElement("h2");
              const actores = document.createElement("p");
              const rating = document.createElement("p");
              const taquilla = document.createElement("p");
              const dequeVa = document.createElement("p");

              imagen.src = detalles.Poster;
              imagen.alt = `Póster de ${detalles.Title}`;

              nombre.textContent = detalles.Title;
              actores.textContent = `Actores: ${detalles.Actors}`;
              rating.textContent = `Puntuación: ${detalles.imdbRating}`;
              taquilla.textContent = `Taquilla: ${detalles.BoxOffice ?? "No disponible"}`;
              dequeVa.textContent = `Detalles: ${detalles.Plot}`;

              divDetails.appendChild(imagen);
              divDetails.appendChild(nombre);
              divDetails.appendChild(actores);
              divDetails.appendChild(rating);
              divDetails.appendChild(taquilla);
              divDetails.appendChild(dequeVa);

              const fondo = document.createElement("div");
              fondo.className = "fondo-detalles";
              divDetails.className = "detalles-pelicula";

              fondo.appendChild(divDetails);

              fondo.addEventListener("click", (evento) => {
                  if (evento.target === fondo) {
                      fondo.remove();
                  }
              });

              document.body.appendChild(fondo);
          }
      )
  }

</script>

<template>

  <input type="search" id="titulo" placeholder="Busca una película…">
  <label for="tipo">Tipo de contenido</label>
  <select id="tipo">
      <option value="movie">Películas</option>
      <option value="series">Series</option>
  </select>
  <section id="resultados" aria-label="Resultados de búsqueda"></section>

</template>

<style scoped>
</style>
