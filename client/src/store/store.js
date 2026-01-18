import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import forumReducer from './slices/forumSlice';
import musicReducer from './slices/musicSlice';
import eventReducer from './slices/eventSlice';
import newsReducer from './slices/newsSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        forum: forumReducer,
        music: musicReducer,
        events: eventReducer,
        news: newsReducer,
    },
});
