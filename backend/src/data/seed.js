"use strict";

require("dotenv").config();

const bcrypt = require("bcryptjs");

const { connectDatabase, disconnectDatabase } = require("../config/database");

const UserModel = require("../models/user.model");
const CategoryModel = require("../models/category.model");
const SiteModel = require("../models/site.model");
const ZoneModel = require("../models/zone.model");
const EventModel = require("../models/event.model");
const ReviewModel = require("../models/review.model");

const usersSeed = require("./users.seed");
const categoriesSeed = require("./categories.seed");
const sitesSeed = require("./sites.seed");
const zonesSeed = require("./zones.seed");
const eventsSeed = require("./events.seed");
const reviewsSeed = require("./reviews.seed");

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

/* El seed es IDEMPOTENTE: vacía las seis colecciones y las vuelve a llenar.
   Se puede correr las veces que haga falta y siempre deja la base igual.

   El orden no es casual. Hay entidades que apuntan a otras por ObjectId, y
   un ObjectId no existe hasta que el documento se inserta. Por eso se va de
   lo independiente a lo dependiente:

       usuarios  ->  categorías  ->  zonas  ->  sitios  ->  eventos y reseñas

   Los archivos .seed.js no pueden escribir ObjectIds (todavia no existen),
   así que usan llaves legibles ("angel", "museo", el nombre del sitio).
   Este script arma mapas llave -> ObjectId conforme va insertando y los usa
   para resolver las referencias de la siguiente tanda. */

const line = (text = "") => console.log(text);
const rule = () => line("-".repeat(62));

async function seedUsers() {
    await UserModel.deleteMany({});

    /* Las contraseñas del seed estan en claro en el archivo, pero NUNCA
       llegan así a MongoDB: cada una pasa por bcrypt aquí, exactamente
       igual que si el usuario se hubiera registrado desde la aplicación. */
    const documents = await Promise.all(
        usersSeed.map(async (user) => ({
            name: user.name,
            email: user.email.toLowerCase(),
            password: await bcrypt.hash(user.password, SALT_ROUNDS),
            role: user.role
        }))
    );

    const inserted = await UserModel.insertMany(documents);

    // Mapa  "angel" -> ObjectId("...")
    const byKey = new Map();

    usersSeed.forEach((user, index) => byKey.set(user.key, inserted[index]._id));

    return { inserted, byKey };
}

async function seedCategories() {
    await CategoryModel.deleteMany({});

    const documents = categoriesSeed.map(({ key, ...rest }) => rest);
    const inserted = await CategoryModel.insertMany(documents);

    const byKey = new Map();

    categoriesSeed.forEach((category, index) =>
        byKey.set(category.key, inserted[index]._id)
    );

    return { inserted, byKey };
}

async function seedZones(usersByKey) {
    await ZoneModel.deleteMany({});

    const documents = zonesSeed.map((zone) => ({
        name: zone.name,
        description: zone.description,
        color: zone.color,
        area: {
            type: "Polygon",
            // El seed trae el anillo suelto; GeoJSON pide una lista de anillos
            coordinates: [zone.coordinates]
        },
        createdBy: usersByKey.get(zone.createdBy)
    }));

    const inserted = await ZoneModel.insertMany(documents);

    return { inserted };
}

async function seedSites(usersByKey, categoriesByKey) {
    await SiteModel.deleteMany({});

    const documents = sitesSeed.map((site) => ({
        name: site.name,
        description: site.description,
        category: categoriesByKey.get(site.category),
        cost: site.cost,
        schedule: site.schedule,
        location: {
            type: "Point",
            coordinates: site.coordinates
        },
        createdBy: usersByKey.get(site.createdBy)
    }));

    const inserted = await SiteModel.insertMany(documents);

    // Mapa  "Teatro Manuel Doblado" -> ObjectId("...")
    const byName = new Map();

    inserted.forEach((site) => byName.set(site.name, site._id));

    return { inserted, byName };
}

async function seedEvents(usersByKey, sitesByName) {
    await EventModel.deleteMany({});

    const documents = eventsSeed.map((event) => {
        const siteId = sitesByName.get(event.site);

        if (!siteId) {
            throw new Error(
                `El evento "${event.title}" apunta al sitio "${event.site}", que no existe en sites.seed.js`
            );
        }

        return {
            title: event.title,
            description: event.description,
            site: siteId,
            startDate: new Date(event.startDate),
            price: event.price,
            createdBy: usersByKey.get(event.createdBy)
        };
    });

    const inserted = await EventModel.insertMany(documents);

    return { inserted };
}

async function seedReviews(usersByKey, sitesByName) {
    await ReviewModel.deleteMany({});

    const documents = reviewsSeed.map((review) => {
        const siteId = sitesByName.get(review.site);

        if (!siteId) {
            throw new Error(
                `La reseña apunta al sitio "${review.site}", que no existe en sites.seed.js`
            );
        }

        return {
            site: siteId,
            user: usersByKey.get(review.user),
            rating: review.rating,
            comment: review.comment
        };
    });

    const inserted = await ReviewModel.insertMany(documents);

    return { inserted };
}

async function runSeed() {
    try {
        const databaseName = await connectDatabase();

        line("");
        line(`Conectado a la base: ${databaseName}`);
        rule();

        const { inserted: users, byKey: usersByKey } = await seedUsers();
        line(`Usuarios      -> ${String(users.length).padStart(3)} documentos (contraseñas cifradas con bcrypt)`);

        const { inserted: categories, byKey: categoriesByKey } = await seedCategories();
        line(`Categorías    -> ${String(categories.length).padStart(3)} documentos`);

        const { inserted: zones } = await seedZones(usersByKey);
        line(`Zonas         -> ${String(zones.length).padStart(3)} polígonos`);

        const { inserted: sites, byName: sitesByName } = await seedSites(
            usersByKey,
            categoriesByKey
        );
        line(`Sitios        -> ${String(sites.length).padStart(3)} puntos`);

        const { inserted: events } = await seedEvents(usersByKey, sitesByName);
        line(`Eventos       -> ${String(events.length).padStart(3)} documentos`);

        const { inserted: reviews } = await seedReviews(usersByKey, sitesByName);
        line(`Reseñas       -> ${String(reviews.length).padStart(3)} documentos`);

        rule();

        /* syncIndexes crea en MongoDB los índices declarados en los esquemas:
           el único de email, el único de name en categorías y los dos
           2dsphere (location en sitios, area en zonas). Sin ellos el filtro
           por zona con $geoWithin no funciona. */
        await Promise.all([
            UserModel.syncIndexes(),
            CategoryModel.syncIndexes(),
            SiteModel.syncIndexes(),
            ZoneModel.syncIndexes(),
            EventModel.syncIndexes(),
            ReviewModel.syncIndexes()
        ]);

        line("Índices sincronizados (unicos y 2dsphere).");
        rule();
        line("Usuario de prueba:  profesor@rutaviva.mx  /  RutaViva2026");
        line("Seed completado.");
        line("");
    } catch (error) {
        line("");
        console.error("Error al cargar los datos:", error.message);
        line("");
        process.exitCode = 1;
    } finally {
        await disconnectDatabase();
    }
}

runSeed();
