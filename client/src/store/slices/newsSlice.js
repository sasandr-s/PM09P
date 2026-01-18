import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosConfig';


export const getNews = createAsyncThunk('news/getNews', async (pageNumber, thunkAPI) => {
    try {
        const response = await api.get(`/news?pageNumber=${pageNumber}`);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const createNewsAction = createAsyncThunk('news/createNews', async (formData, thunkAPI) => {
    try {
        const config = {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        };
        const response = await api.post('/news', formData, config);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const deleteNewsAction = createAsyncThunk('news/deleteNews', async (id, thunkAPI) => {
    try {
        await api.delete(`/news/${id}`);
        return id;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

const newsSlice = createSlice({
    name: 'news',
    initialState: {
        news: [],
        page: 1,
        pages: 1,
        loading: false,
        error: null
    },
    reducers: {
        setPage: (state, action) => {
            state.page = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(getNews.pending, (state) => {
                state.loading = true;
            })
            .addCase(getNews.fulfilled, (state, action) => {
                state.loading = false;
                state.news = action.payload.news;
                state.page = action.payload.page;
                state.pages = action.payload.pages;
            })
            .addCase(getNews.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(createNewsAction.fulfilled, () => {
            })
            .addCase(deleteNewsAction.fulfilled, (state, action) => {
                state.news = state.news.filter(item => item._id !== action.payload);
            });
    }
});

export const { setPage } = newsSlice.actions;
export default newsSlice.reducer;
