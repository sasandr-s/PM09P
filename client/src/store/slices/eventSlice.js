import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosConfig';

export const getEvents = createAsyncThunk('events/getEvents', async (_, thunkAPI) => {
    try {
        const response = await api.get('/events');
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const getEventById = createAsyncThunk('events/getEventById', async (id, thunkAPI) => {
    try {
        const response = await api.get(`/events/${id}`);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const registerForEvent = createAsyncThunk('events/registerForEvent', async (id, thunkAPI) => {
    try {
        const { auth } = thunkAPI.getState();
        const response = await api.post(`/events/${id}/register`, {});
        return { eventId: id, userId: auth.user._id, message: response.data.message };
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const createEventReview = createAsyncThunk('events/createEventReview', async ({ eventId, rating, comment }, thunkAPI) => {
    try {
        const response = await api.post(`/events/${eventId}/reviews`, { rating, comment });
        return { eventId, message: response.data.message };
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const createEvent = createAsyncThunk('events/createEvent', async (eventData, thunkAPI) => {
    try {
        const response = await api.post('/events', eventData);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const deleteEvent = createAsyncThunk('events/deleteEvent', async (id, thunkAPI) => {
    try {
        await api.delete(`/events/${id}`);
        return id;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const deleteEventReview = createAsyncThunk('events/deleteReview', async ({ eventId, reviewId }, thunkAPI) => {
    try {
        await api.delete(`/events/${eventId}/reviews/${reviewId}`);
        return { eventId, reviewId };
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

const eventSlice = createSlice({
    name: 'events',
    initialState: {
        events: [],
        currentEvent: null,
        loading: false,
        error: null,
    },
    reducers: {
        resetEventError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(getEvents.pending, (state) => { state.loading = true; })
            .addCase(getEvents.fulfilled, (state, action) => {
                state.loading = false;
                state.events = action.payload;
            })
            .addCase(getEvents.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(getEventById.fulfilled, (state, action) => {
                state.currentEvent = action.payload;
            })
            .addCase(registerForEvent.fulfilled, (state, action) => {
                const event = state.events.find(e => e._id === action.payload.eventId);
                if (event && !event.attendees.includes(action.payload.userId)) {
                    event.attendees.push(action.payload.userId);
                }
                if (state.currentEvent && state.currentEvent._id === action.payload.eventId) {
                    if (!state.currentEvent.attendees.includes(action.payload.userId)) {
                        state.currentEvent.attendees.push(action.payload.userId);
                    }
                }
            })
            .addCase(createEvent.fulfilled, (state, action) => {
                state.events.unshift(action.payload);
            })
            .addCase(deleteEvent.fulfilled, (state, action) => {
                state.events = state.events.filter(e => e._id !== action.payload);
            })
            .addCase(deleteEventReview.fulfilled, (state, action) => {
                if (state.currentEvent && state.currentEvent._id === action.payload.eventId) {
                    state.currentEvent.reviews = state.currentEvent.reviews.filter(
                        r => r._id !== action.payload.reviewId
                    );
                }
            })
            .addCase(createEventReview.fulfilled, (state, action) => {
                if (state.currentEvent && state.currentEvent._id === action.payload.eventId) {
                    state.currentEvent.reviews.push(action.payload.review);
                }
            });
    }
});

export const { resetEventError } = eventSlice.actions;
export default eventSlice.reducer;
