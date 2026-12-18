# FJAH City

Mi portfolio no es una página con un currículum: es una ciudad. Cada edificio es una parte
de mi vida y se puede entrar en él.

**[fjaguayo.github.io](https://fjaguayo.github.io)** · en español y en inglés · mejor en ordenador, pero funciona en el móvil

## Quién soy

Soy Javier (Francisco Javier Aguayo Hernández), de Córdoba.

Empecé por el lado físico de la tecnología: bachillerato tecnológico en La Salle, FP de
Automatización y Robótica Industrial en el Colegio San José y tres años de Ingeniería
Electrónica Industrial en la Universidad de Málaga. En Málaga entré en STAR UMA, el equipo
de robótica de la universidad, y acabé llevándolo como codirector y responsable de hardware:
robots autónomos, entre ellos uno de rescate, un equipo que pasó de unas 10 personas a unas 50
y unos 50.000 € conseguidos con patrocinadores.

De ahí pasé al software. Hoy soy CTO y desarrollador full-stack en ICB, una plataforma B2B
de inteligencia comercial con IA que montamos entre tres socios.

Fuera del trabajo voy al gimnasio, juego (Baldur's Gate 3, Ghost of Tsushima, Subnautica),
tengo mi propia campaña de DnD, escucho mucho Arctic Monkeys y The Neighbourhood, he estado en
14 países y cuido de dos jerbos, Lola y Gustavo, un insecto palo que se llama Bartolo y una
colonia de hormigas.

## La ciudad

| Edificio | Qué hay dentro |
|----------|----------------|
| Universidad | Mi formación, del colegio a la universidad |
| El Taller | Mis proyectos propios: NISGUARD y Contraste |
| Cartel de bienvenida | Mi currículum, para leerlo o descargarlo en PDF |
| Aeropuerto | Un globo 3D con los países que he visitado |
| Gimnasio | Mi rutina y mi rango en Symmetry |
| Arcade | Mis grupos y canciones, mis juegos y la campaña de DnD |
| Cine | Mis series, pelis, animación y anime favoritos |
| El Parque | Mis mascotas, cada una en su terrario |
| Centro Cívico | Mis redes |
| Correos | Una postal para escribirme |
| Metro | El plano para ir directo a cualquier edificio |

La Empresa y la Casa siguen en obras.

## Cómo está hecha

React 19, TypeScript, Vite, Tailwind CSS v4 y Framer Motion. El globo del aeropuerto usa
Three.js con d3-geo. Se publica sola en GitHub Pages con GitHub Actions cada vez que algo
llega a `main`.

Las ilustraciones originales están en `Imagenes/` y no se editan a mano. Un script de
Python con OpenCV (`scripts/`) les quita el fondo, dibuja la silueta que aparece al pasar
el ratón y calcula el contorno de cada edificio, para que solo responda el dibujo y no el
rectángulo de la imagen.

```
src/          la web: componentes, interiores de cada edificio y datos (src/data)
src/content/  lo que se edita desde el panel /admin (JSON)
src/admin/    el panel /admin
admin/        página de entrada del panel
public/       imágenes ya procesadas, el CV en PDF y lo que se sirve tal cual
Imagenes/     ilustraciones originales
scripts/      procesado de las imágenes (Python + OpenCV)
docs/         especificaciones del proyecto
```

## Panel para editar

En [fjaguayo.github.io/admin](https://fjaguayo.github.io/admin/) hay un panel para cambiar el CV,
el contacto, las redes, la formación, los viajes, el cine, los proyectos, el arcade, el gimnasio y las mascotas sin tocar
código. Se entra con una llave de GitHub (un token que solo puede escribir en este repo; el
propio panel explica cómo crearla). Al publicar, el panel hace un commit en `main` y la web se
vuelve a publicar sola en un par de minutos.

Los textos y listas que edita viven en `src/content/*.json`. Para que algo nuevo se pueda editar
desde el panel, se mueve a uno de esos JSON y se describe en `src/admin/sections.ts`.

## Probarla en local

```bash
npm install
npm run dev
```

Para colocar edificios hay un editor que solo existe en desarrollo: abre
`http://localhost:5173/?edit`, arrastra, cambia el tamaño con la rueda o con +/− y pulsa
"Copiar coordenadas" para pegarlas en `src/data/buildings.ts`.

Para regenerar las imágenes desde los originales:

```bash
pip install opencv-python-headless pillow numpy
npm run assets
```

Para publicar, en Settings → Pages la fuente tiene que ser "GitHub Actions".

## Contacto

La forma más bonita es la postal de Correos, dentro de la web. Si no, estoy en
[LinkedIn](https://www.linkedin.com/in/francisco-javier-aguayo-hern%C3%A1ndez-10a50b295/).
