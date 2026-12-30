# Baires en miniatura

Buenos Aires en un planeta de bolsillo: una maqueta 3D interactiva con las manzanas reales de la Ciudad, sus 48 barrios, la Avenida Corrientes, el Subte y la Provincia.

**Verla en línea:** https://jedbweb-ai.github.io/baires-en-miniatura/

## Qué tiene

- Las 12.000 manzanas reales de la Ciudad, con sus lotes, pulmones de manzana y edificios según el barrio, y el Gran Buenos Aires alrededor.
- 60 lugares modelados en código, con historia, datos, foto (menos el Konex, que no tiene una con licencia libre) y, en muchos casos, una acción (girar el Puente de la Mujer, festejar en el Obelisco, largar una carrera en el Hipódromo).
- 48 barrios y 27 partidos con sus límites, avenidas con su nombre pintado, autopistas elevadas, trenes por las vías reales y las seis líneas de Subte con sus estaciones.
- Calles con sendas peatonales, cordones, semáforos, manos reales y tránsito que frena, cede el paso y esquiva las plazas.
- El río de Tigre y el Delta, con sus arroyos, casas sobre pilotes, lanchas y kayaks. Del otro lado del Río de la Plata, Colonia del Sacramento.
- La hora del día: amanecer, mediodía, atardecer y noche, con sombras que se mueven y ventanas que se encienden.
- Viajes: subirse a un colectivo, taxi, tren, Subte, avión, al ferry a Colonia o a una lancha del Delta.
- Juego "¿Dónde queda?", buscador de lugares, barrios, calles y estaciones, recorrido guiado y pasaporte de lugares visitados.
- Español, inglés y portugués. Computadora y celular.

## Cómo está hecha

El sitio es un solo archivo, `index.html`, con [Three.js](https://threejs.org/) 0.160 desde jsDelivr. Se puede abrir con doble clic.

El código fuente está en `src/`. Después de cambiar algo:

```
node tools/armar.mjs     # vuelve a generar index.html
node tools/servir.mjs    # lo muestra en http://localhost:5173
```

`tools/datos.mjs` convierte los datos abiertos en `src/00-datos.js`. La ciudad se proyecta con un "ojo de pez" centrado en el Obelisco: el centro va casi a escala y las distancias se comprimen hacia afuera, para que entren también Tigre, Luján, La Plata y Colonia. Los monumentos están agrandados y algunos se corren un poco para no pisarse: `src/52-asiento.js` mide cada uno, lo alinea con su cuadra, lo separa de los vecinos y le abre una plaza a medida.

### Agregar un lugar

1. Sumar la ficha (coordenadas, textos, foto) en `src/23-lugares-v3.js` y su `id` en el orden del final.
2. Dibujar la maqueta con el mismo `id` en `src/42-monumentos-v3.js`.
3. Correr `node tools/armar.mjs`. La plaza, las calles y los edificios de alrededor se acomodan solos.

## Créditos

- Manzanas, calles, barrios, espacios verdes, Subte y ferrocarril: [Buenos Aires Data](https://data.buenosaires.gob.ar/), Gobierno de la Ciudad de Buenos Aires (CC BY 2.5 AR).
- Partidos y rutas de la Provincia: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL).
- Fotos de Wikimedia Commons, enlazadas desde su servidor:

| Lugar | Archivo | Autor | Licencia |
|---|---|---|---|
| Obelisco | [Obelisco de Buenos Aires at sunset.jpg](https://commons.wikimedia.org/wiki/File:Obelisco_de_Buenos_Aires_at_sunset.jpg) | Dpalma01 | CC BY-SA 4.0 |
| Avenida Corrientes | [Av Corrientes de noche, buenos aires.jpg](https://commons.wikimedia.org/wiki/File:Av_Corrientes_de_noche%2C_buenos_aires.jpg) | GCBA | CC BY 2.5 ar |
| Teatro Colón | [Fachada del Teatro Colón en Buenos Aires, Argentina.jpg](https://commons.wikimedia.org/wiki/File:Fachada_del_Teatro_Col%C3%B3n_en_Buenos_Aires%2C_Argentina.jpg) | EEJCC | CC0 |
| Café Tortoni | [Café Tortoni 01.jpg](https://commons.wikimedia.org/wiki/File:Caf%C3%A9_Tortoni_01.jpg) | Bernard Gagnon | CC BY-SA 4.0 |
| Palacio Barolo | [Palacio Barolo visto de frente.jpg](https://commons.wikimedia.org/wiki/File:Palacio_Barolo_visto_de_frente.jpg) | EEJCC | CC0 |
| Congreso de la Nación | [Congreso Nacional Buenos Aires.jpg](https://commons.wikimedia.org/wiki/File:Congreso_Nacional_Buenos_Aires.jpg) | Jacobo Tarrío | CC BY 2.0 |
| Cabildo | [Cabildo de Buenos Aires 2023.jpg](https://commons.wikimedia.org/wiki/File:Cabildo_de_Buenos_Aires_2023.jpg) | Fernando | CC BY-SA 4.0 |
| Catedral Metropolitana | [Catedral Metropolitana - Buenos Aires.jpg](https://commons.wikimedia.org/wiki/File:Catedral_Metropolitana_-_Buenos_Aires.jpg) | The Cosmonaut | CC BY-SA 2.5 ca |
| Casa Rosada | [Casa Rosada, Buenos Aires, Argentina.jpg](https://commons.wikimedia.org/wiki/File:Casa_Rosada%2C_Buenos_Aires%2C_Argentina.jpg) | Diego Delso | CC BY-SA 3.0 |
| Palacio Libertad | [Centro Cultural Nestor C. Kirchner.jpg](https://commons.wikimedia.org/wiki/File:Centro_Cultural_Nestor_C._Kirchner.jpg) | Lorena Cacciola | CC BY-SA 4.0 |
| Puente de la Mujer | [Buenos Aires Puente de la Mujer 1030985.jpg](https://commons.wikimedia.org/wiki/File:Buenos_Aires_Puente_de_la_Mujer_1030985.jpg) | Ermell | CC BY-SA 4.0 |
| Fragata Sarmiento | [Fragata Sarmiento in 2026.jpg](https://commons.wikimedia.org/wiki/File:Fragata_Sarmiento_in_2026.jpg) | Gonzabar77 | CC BY 4.0 |
| Reserva Ecológica | [Reserva Ecológica Costanera Sur, 01.jpg](https://commons.wikimedia.org/wiki/File:Reserva_Ecol%C3%B3gica_Costanera_Sur%2C_01.jpg) | Roberto Fiadone | CC BY-SA 4.0 |
| Mercado de San Telmo | [Mercado de San Telmo 2025 02.jpg](https://commons.wikimedia.org/wiki/File:Mercado_de_San_Telmo_2025_02.jpg) | ProtoplasmaKid | CC BY-SA 4.0 |
| Parque Lezama | [Buenos Aires - San Telmo - Parque Lezama.jpg](https://commons.wikimedia.org/wiki/File:Buenos_Aires_-_San_Telmo_-_Parque_Lezama.jpg) | Libertinus | CC BY-SA 2.0 |
| Usina del Arte | [Usina del Arte en La Noche de los Museos 2022.jpg](https://commons.wikimedia.org/wiki/File:Usina_del_Arte_en_La_Noche_de_los_Museos_2022.jpg) | Mauro Alfieri | CC BY-SA 2.5 |
| Caminito | [Buenos Aires - La Boca - Caminito - 200807i.jpg](https://commons.wikimedia.org/wiki/File:Buenos_Aires_-_La_Boca_-_Caminito_-_200807i.jpg) | Luis Argerich | CC BY 2.0 |
| Puente Transbordador | [Buenos Aires Most Transportowy 2.jpg](https://commons.wikimedia.org/wiki/File:Buenos_Aires_Most_Transportowy_2.jpg) | Andrzej Otrębski | CC BY-SA 4.0 |
| La Bombonera | [La Bombonera 2.jpg](https://commons.wikimedia.org/wiki/File:La_Bombonera_2.jpg) | Matibro | CC BY-SA 4.0 |
| Estación Constitución | [Fachada estación Constitución.png](https://commons.wikimedia.org/wiki/File:Fachada_estaci%C3%B3n_Constituci%C3%B3n.png) | Marcelo Baiardi / GCBA | CC BY 2.0 |
| El Palacio Ducó | [Huracan palacio duco.jpg](https://commons.wikimedia.org/wiki/File:Huracan_palacio_duco.jpg) | Autor sin identificar | Dominio público |
| Galerías Pacífico | [Buenos Aires - Galerías Pacífico.jpg](https://commons.wikimedia.org/wiki/File:Buenos_Aires_-_Galer%C3%ADas_Pac%C3%ADfico.jpg) | Rodrigo Galindez | CC BY 2.0 |
| Edificio Kavanagh | [Kavanagh building.jpg](https://commons.wikimedia.org/wiki/File:Kavanagh_building.jpg) | Marcos Prack | CC BY 2.0 |
| Torre Monumental | [HotelSheratonyTorreMonumentalBsAs-jul2016 (edit by C messier).jpg](https://commons.wikimedia.org/wiki/File:HotelSheratonyTorreMonumentalBsAs-jul2016_(edit_by_C_messier).jpg) | ezarate, edited by C messier | CC BY-SA 4.0 |
| Estación Retiro | [Estación Retiro Mitre (fachada restaurada).jpg](https://commons.wikimedia.org/wiki/File:Estaci%C3%B3n_Retiro_Mitre_(fachada_restaurada).jpg) | JonySniuk | CC BY-SA 4.0 |
| El Ateneo Grand Splendid | [Yenny Ateneo Grand Splendid.jpg](https://commons.wikimedia.org/wiki/File:Yenny_Ateneo_Grand_Splendid.jpg) | Roberto Fiadone | CC BY-SA 3.0 |
| Palacio de Aguas Corrientes | [Palacio de Aguas Corrientes, Buenos Aires - 08.jpg](https://commons.wikimedia.org/wiki/File:Palacio_de_Aguas_Corrientes%2C_Buenos_Aires_-_08.jpg) | Sergio Moises Panei Pitrau | CC BY 4.0 |
| El Abasto | [Abasto de Buenos Aires.jpg](https://commons.wikimedia.org/wiki/File:Abasto_de_Buenos_Aires.jpg) | Nsimean | CC BY-SA 3.0 |
| Cementerio de la Recoleta | [Cementerio de la Recoleta.jpg](https://commons.wikimedia.org/wiki/File:Cementerio_de_la_Recoleta.jpg) | Sking | CC BY-SA 3.0 |
| Biblioteca Nacional | [Biblioteca Nacional "Mariano Moreno".jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_Nacional_%22Mariano_Moreno%22.jpg) | Gaboto2018 | CC BY-SA 4.0 |
| Facultad de Derecho | [Facultad de Derecho UBA (2014).jpg](https://commons.wikimedia.org/wiki/File:Facultad_de_Derecho_UBA_(2014).jpg) | Lars Curfs (Grashoofd) | CC BY-SA 3.0 nl |
| Floralis Genérica | [Floralis Genérica (27547134408).jpg](https://commons.wikimedia.org/wiki/File:Floralis_Gen%C3%A9rica_(27547134408).jpg) | Deensel | CC BY 2.0 |
| MALBA | [MALBA, Buenos Aires, Argentina.jpg](https://commons.wikimedia.org/wiki/File:MALBA%2C_Buenos_Aires%2C_Argentina.jpg) | OneEuropeanHeart | CC BY 3.0 |
| Jardín Japonés | [Buenos Aires - Jardín Japonés - 200806a.jpg](https://commons.wikimedia.org/wiki/File:Buenos_Aires_-_Jard%C3%ADn_Japon%C3%A9s_-_200806a.jpg) | Luis Argerich | CC BY 2.0 |
| Planetario Galileo Galilei | [Planetario Galileo Galilei-capturemind.jpg](https://commons.wikimedia.org/wiki/File:Planetario_Galileo_Galilei-capturemind.jpg) | Mariano Gilioli | CC BY-SA 4.0 |
| El Rosedal | [Rosedal de palermo en 2026 01.jpg](https://commons.wikimedia.org/wiki/File:Rosedal_de_palermo_en_2026_01.jpg) | Autor sin identificar | CC BY 2.5 ar |
| Hipódromo de Palermo | [Hipódromo Argentino de Palermo.jpg](https://commons.wikimedia.org/wiki/File:Hip%C3%B3dromo_Argentino_de_Palermo.jpg) | Johannacodutti | CC BY-SA 4.0 |
| Aeroparque Jorge Newbery | [Aeroparque Jorge Newberry-Overview (by Darío Crusafón).jpg](https://commons.wikimedia.org/wiki/File:Aeroparque_Jorge_Newberry-Overview_(by_Dar%C3%ADo_Crusaf%C3%B3n).jpg) | Darío Crusafón | CC BY-SA 2.5 es |
| Plaza Serrano | [Plaza Cortazar 1.jpg](https://commons.wikimedia.org/wiki/File:Plaza_Cortazar_1.jpg) | Omar Uran | CC BY 2.0 |
| Movistar Arena | [Movistar Arena junio de 2025 - BugWarp 03.jpg](https://commons.wikimedia.org/wiki/File:Movistar_Arena_junio_de_2025_-_BugWarp_03.jpg) | BugWarp | CC BY-SA 4.0 |
| Parque Centenario | [Buenos Aires - Caballito - Parque Centenario.jpg](https://commons.wikimedia.org/wiki/File:Buenos_Aires_-_Caballito_-_Parque_Centenario.jpg) | Galio | CC BY-SA 3.0 |
| Cementerio de la Chacarita | [Cementerio de La Chacarita 01.JPG](https://commons.wikimedia.org/wiki/File:Cementerio_de_La_Chacarita_01.JPG) | ProtoplasmaKid | CC BY-SA 4.0 |
| Feria de Mataderos | [Corrida de Sortija.jpg](https://commons.wikimedia.org/wiki/File:Corrida_de_Sortija.jpg) | Roberto Fiadone | CC BY-SA 3.0 |
| Torre Espacial | [Parque de la Ciudad - Torre Espacial.jpg](https://commons.wikimedia.org/wiki/File:Parque_de_la_Ciudad_-_Torre_Espacial.jpg) | Emiliano_T | CC BY-SA 4.0 |
| Barrio Chino | [Barrio Chino, Belgrano C, Buenos Aires.jpg](https://commons.wikimedia.org/wiki/File:Barrio_Chino%2C_Belgrano_C%2C_Buenos_Aires.jpg) | Roberto Fiadone | CC BY-SA 4.0 |
| Estadio Monumental | [Estadio Monumental (River Plate), Buenos Aires ARG.jpg](https://commons.wikimedia.org/wiki/File:Estadio_Monumental_(River_Plate)%2C_Buenos_Aires_ARG.jpg) | Stefano Vigorelli | CC BY-SA 4.0 |
| Cancha de Platense | [Estadio de platense 2026.jpg](https://commons.wikimedia.org/wiki/File:Estadio_de_platense_2026.jpg) | Fernando Martello | CC BY-SA 4.0 |
| Catedral de San Isidro | [Catedral de San Isidro Buenos Aires.JPG](https://commons.wikimedia.org/wiki/File:Catedral_de_San_Isidro_Buenos_Aires.JPG) | Rcidte | Public domain |
| Museo de Arte Tigre | [Panorama Tigre.jpg](https://commons.wikimedia.org/wiki/File:Panorama_Tigre.jpg) | Luis Argerich | CC BY 2.0 |
| Puerto de Frutos | [Canales del Delta de Tigre 01.jpg](https://commons.wikimedia.org/wiki/File:Canales_del_Delta_de_Tigre_01.jpg) | ProtoplasmaKid | CC BY-SA 4.0 |
| Delta del Paraná | [Casa Museo Sarmiento - Tigre, Buenos Aires Province - Argentina - 9 Sept. 2014.jpg](https://commons.wikimedia.org/wiki/File:Casa_Museo_Sarmiento_-_Tigre%2C_Buenos_Aires_Province_-_Argentina_-_9_Sept._2014.jpg) | Niels Mickers | CC BY 2.0 |
| Los estadios de Avellaneda | [Estadio Presidente Peron.jpg](https://commons.wikimedia.org/wiki/File:Estadio_Presidente_Peron.jpg) | Sentencia Gráfica Estudio | CC0 |
| Aeropuerto de Ezeiza | [Ezeiza International Airport satellite.jpg](https://commons.wikimedia.org/wiki/File:Ezeiza_International_Airport_satellite.jpg) | Pierre Markuse | CC BY 2.0 |
| República de los Niños | [Calle Principal del Centro Cívicol (al fondo Casa de Gobierno).jpg](https://commons.wikimedia.org/wiki/File:Calle_Principal_del_Centro_C%C3%ADvicol_(al_fondo_Casa_de_Gobierno).jpg) | Fernando Gandolfi | CC BY-SA 3.0 |
| Catedral de La Plata | [Frente Iglesia Catedral desde Plaza Moreno.JPG](https://commons.wikimedia.org/wiki/File:Frente_Iglesia_Catedral_desde_Plaza_Moreno.JPG) | Federico Pinto | CC BY-SA 3.0 |
| Basílica de Luján | [BasílicaLujan-jul2016 (cropped).png](https://commons.wikimedia.org/wiki/File:Bas%C3%ADlicaLujan-jul2016_(cropped).png) | Ezarate | CC BY-SA 4.0 |
| Colonia del Sacramento | [Colonia del Sacramento 2016 004.jpg](https://commons.wikimedia.org/wiki/File:Colonia_del_Sacramento_2016_004.jpg) | Mike Peel (www.mikepeel.net) | CC BY-SA 4.0 |
| Plaza de Toros | [Plaza de Toros - Colonia del Sacramento 2.jpg](https://commons.wikimedia.org/wiki/File:Plaza_de_Toros_-_Colonia_del_Sacramento_2.jpg) | Mx. Granger | CC0 |
