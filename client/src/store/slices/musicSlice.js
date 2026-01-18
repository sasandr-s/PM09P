import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosConfig';

export const getTracks = createAsyncThunk('music/getTracks', async ({ keyword = '', pageNumber = 1 } = {}, thunkAPI) => {
    try {
        const response = await api.get(`/music/tracks?keyword=${keyword}&pageNumber=${pageNumber}`);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const createTrackAction = createAsyncThunk('music/createTrack', async (formData, thunkAPI) => {
    try {
        const config = { headers: { 'Content-Type': 'multipart/form-data' } };
        const response = await api.post('/music/tracks', formData, config);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const deleteTrackAction = createAsyncThunk('music/deleteTrack', async (id, thunkAPI) => {
    try {
        await api.delete(`/music/tracks/${id}`);
        return id;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const getPopularTracks = createAsyncThunk('music/getPopularTracks', async (_, thunkAPI) => {
    try {
        const response = await api.get('/music/popular');
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const getAlbums = createAsyncThunk('music/getAlbums', async (_, thunkAPI) => {
    try {
        const response = await api.get('/music/albums');
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const getAlbumById = createAsyncThunk('music/getAlbumById', async (id, thunkAPI) => {
    try {
        const response = await api.get(`/music/albums/${id}`);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const createAlbum = createAsyncThunk('music/createAlbum', async (formData, thunkAPI) => {
    try {
        const config = { headers: { 'Content-Type': 'multipart/form-data' } };
        const response = await api.post('/music/albums', formData, config);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const deleteAlbum = createAsyncThunk('music/deleteAlbum', async (id, thunkAPI) => {
    try {
        await api.delete(`/music/albums/${id}`);
        return id;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const addAlbumReview = createAsyncThunk('music/addAlbumReview', async ({ albumId, rating, comment }, thunkAPI) => {
    try {
        const response = await api.post(`/music/albums/${albumId}/reviews`, { rating, comment });
        return { albumId, review: response.data.review };
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const deleteAlbumReview = createAsyncThunk('music/deleteAlbumReview', async ({ albumId, reviewId }, thunkAPI) => {
    try {
        await api.delete(`/music/albums/${albumId}/reviews/${reviewId}`);
        return { albumId, reviewId };
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const addTrackToAlbum = createAsyncThunk('music/addTrackToAlbum', async ({ albumId, trackId }, thunkAPI) => {
    try {
        await api.post(`/music/albums/${albumId}/tracks`, { trackId });
        return { albumId, trackId };
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const removeTrackFromAlbum = createAsyncThunk('music/removeTrackFromAlbum', async ({ albumId, trackId }, thunkAPI) => {
    try {
        await api.delete(`/music/albums/${albumId}/tracks/${trackId}`);
        return { albumId, trackId };
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const getTrackById = createAsyncThunk('music/getTrackById', async (id, thunkAPI) => {
    try {
        const response = await api.get(`/music/tracks/${id}`);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const createTrackReview = createAsyncThunk('music/createTrackReview', async ({ trackId, rating, comment }, thunkAPI) => {
    try {
        const response = await api.post(`/music/tracks/${trackId}/reviews`, { rating, comment });
        return { trackId, review: response.data.review, message: response.data.message };
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const deleteTrackReview = createAsyncThunk('music/deleteTrackReview', async ({ trackId, reviewId }, thunkAPI) => {
    try {
        await api.delete(`/music/tracks/${trackId}/reviews/${reviewId}`);
        return { trackId, reviewId };
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const getUserReviews = createAsyncThunk('music/getUserReviews', async (_, thunkAPI) => {
    try {
        const response = await api.get('/music/my-reviews');
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const fetchPlaylists = createAsyncThunk('music/fetchPlaylists', async (_, thunkAPI) => {
    try {
        const response = await api.get('/music/playlists');
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const createPlaylist = createAsyncThunk('music/createPlaylist', async (title, thunkAPI) => {
    try {
        const response = await api.post('/music/playlists', { title });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const deletePlaylistAction = createAsyncThunk('music/deletePlaylist', async (id, thunkAPI) => {
    try {
        await api.delete(`/music/playlists/${id}`);
        return id;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const addTrackToPlaylist = createAsyncThunk('music/addTrackToPlaylist', async ({ playlistId, trackId }, thunkAPI) => {
    try {
        await api.post(`/music/playlists/${playlistId}/tracks`, { trackId });
        return { playlistId, trackId };
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const removeTrackFromPlaylist = createAsyncThunk('music/removeTrackFromPlaylist', async ({ playlistId, trackId }, thunkAPI) => {
    try {
        await api.delete(`/music/playlists/${playlistId}/tracks/${trackId}`);
        return { playlistId, trackId };
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const updatePlaylistTitle = createAsyncThunk('music/updatePlaylistTitle', async ({ playlistId, title }, thunkAPI) => {
    try {
        const response = await api.put(`/music/playlists/${playlistId}`, { title });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

const musicSlice = createSlice({
    name: 'music',
    initialState: {
        tracks: [],
        popularTracks: [],
        albums: [],
        playlists: [],
        userReviews: [],
        currentTrack: null,
        currentAlbum: null,
        page: 1,
        pages: 1,
        loading: false,
        loadingPlaylists: false,
        loadingReviews: false,
        error: null,
    },
    reducers: {
        resetMusicError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(getTracks.pending, (state) => { state.loading = true; })
            .addCase(getTracks.fulfilled, (state, action) => {
                state.loading = false;
                state.tracks = action.payload.tracks;
                state.page = action.payload.page;
                state.pages = action.payload.pages;
            })
            .addCase(getTracks.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(getPopularTracks.fulfilled, (state, action) => {
                state.popularTracks = action.payload;
            })
            .addCase(getAlbums.fulfilled, (state, action) => {
                state.albums = action.payload;
            })
            .addCase(getTrackById.fulfilled, (state, action) => {
                state.currentTrack = action.payload;
            })
            .addCase(getAlbumById.fulfilled, (state, action) => {
                state.currentAlbum = action.payload;
            })
            .addCase(deleteAlbum.fulfilled, (state, action) => {
                state.albums = state.albums.filter(a => a._id !== action.payload);
            })
            .addCase(addAlbumReview.fulfilled, (state, action) => {
                if (state.currentAlbum && state.currentAlbum._id === action.payload.albumId) {
                    state.currentAlbum.reviews.push(action.payload.review);
                }
                const album = state.albums.find(a => a._id === action.payload.albumId);
                if (album) {
                    album.reviews.push(action.payload.review);
                }
            })
            .addCase(getUserReviews.pending, (state) => { state.loadingReviews = true; })
            .addCase(getUserReviews.fulfilled, (state, action) => {
                state.loadingReviews = false;
                state.userReviews = action.payload;
            })
            .addCase(fetchPlaylists.pending, (state) => { state.loadingPlaylists = true; })
            .addCase(fetchPlaylists.fulfilled, (state, action) => {
                state.loadingPlaylists = false;
                state.playlists = action.payload;
            })
            .addCase(deletePlaylistAction.fulfilled, (state, action) => {
                state.playlists = state.playlists.filter(p => p._id !== action.payload);
            })
            .addCase(deleteTrackAction.fulfilled, (state, action) => {
                state.tracks = state.tracks.filter(t => t._id !== action.payload);
            })
            .addCase(createTrackAction.fulfilled, (state, action) => {
                state.tracks.unshift(action.payload);
            })
            .addCase(createPlaylist.fulfilled, (state, action) => {
                state.playlists.push(action.payload);
            })
            .addCase(createTrackReview.fulfilled, (state, action) => {
                const track = state.tracks.find(t => t._id === action.payload.trackId);
                if (track) {
                    track.reviews.push(action.payload.review);
                    track.numReviews = track.reviews.length;
                    track.rating = track.reviews.reduce((acc, item) => item.rating + acc, 0) / track.reviews.length;
                }
                if (state.currentTrack && state.currentTrack._id === action.payload.trackId) {
                    state.currentTrack.reviews.push(action.payload.review);
                    state.currentTrack.numReviews = state.currentTrack.reviews.length;
                    state.currentTrack.rating = state.currentTrack.reviews.reduce((acc, item) => item.rating + acc, 0) / state.currentTrack.reviews.length;
                }
            })
            .addCase(deleteTrackReview.fulfilled, (state, action) => {
                const track = state.tracks.find(t => t._id === action.payload.trackId);
                if (track) {
                    track.reviews = track.reviews.filter(r => r._id !== action.payload.reviewId);
                    track.numReviews = track.reviews.length;
                    track.rating = track.reviews.length > 0
                        ? track.reviews.reduce((acc, item) => item.rating + acc, 0) / track.reviews.length
                        : 0;
                }
                if (state.currentTrack && state.currentTrack._id === action.payload.trackId) {
                    state.currentTrack.reviews = state.currentTrack.reviews.filter(r => r._id !== action.payload.reviewId);
                    state.currentTrack.numReviews = state.currentTrack.reviews.length;
                    state.currentTrack.rating = state.currentTrack.reviews.length > 0
                        ? state.currentTrack.reviews.reduce((acc, item) => item.rating + acc, 0) / state.currentTrack.reviews.length
                        : 0;
                }
            });
    }
});

export const { resetMusicError } = musicSlice.actions;
export default musicSlice.reducer;
