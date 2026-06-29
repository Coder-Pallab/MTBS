import { DataTypes } from 'sequelize';
import { sequelize } from '../configs/db.js';
import Movie from './Movie.js';

const Show = sequelize.define('Show', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    movieId: {
        type: DataTypes.STRING,
        allowNull: false,
        references: {
            model: Movie,
            key: 'id'
        }
    },
    showDateTime: {
        type: DataTypes.DATE,
        allowNull: false,
    },
    showPrice: {
        type: DataTypes.FLOAT,
        allowNull: false,
    },
    occupiedSeats: {
        type: DataTypes.JSON,
        defaultValue: {},
    },
}, {
    timestamps: false,
});

Show.belongsTo(Movie, { foreignKey: 'movieId', as: 'movie' });
Movie.hasMany(Show, { foreignKey: 'movieId', as: 'shows' });

export default Show;