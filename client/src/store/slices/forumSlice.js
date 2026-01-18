import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosConfig';

export const getTopics = createAsyncThunk('forum/getTopics', async (_, thunkAPI) => {
    try {
        const response = await api.get('/forum/topics');
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const getTopicDetails = createAsyncThunk('forum/getTopicDetails', async (id, thunkAPI) => {
    try {
        const response = await api.get(`/forum/topics/${id}`);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const createTopic = createAsyncThunk('forum/createTopic', async (topicData, thunkAPI) => {
    try {
        const response = await api.post('/forum/topics', topicData);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const deleteTopic = createAsyncThunk('forum/deleteTopic', async (id, thunkAPI) => {
    try {
        await api.delete(`/forum/topics/${id}`);
        return id;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const createPost = createAsyncThunk('forum/createPost', async ({ topicId, content, parentPost }, thunkAPI) => {
    try {
        const response = await api.post(`/forum/topics/${topicId}/posts`, { content, parentPost });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const deletePost = createAsyncThunk('forum/deletePost', async (id, thunkAPI) => {
    try {
        await api.delete(`/forum/posts/${id}`);
        return id;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const getCategories = createAsyncThunk('forum/getCategories', async (_, thunkAPI) => {
    try {
        const response = await api.get('/forum/categories');
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const createCategory = createAsyncThunk('forum/createCategory', async (categoryData, thunkAPI) => {
    try {
        const response = await api.post('/forum/categories', categoryData);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const deleteCategory = createAsyncThunk('forum/deleteCategory', async (id, thunkAPI) => {
    try {
        await api.delete(`/forum/categories/${id}`);
        return id;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});


const initialState = {
    topics: [],
    currentTopic: null,
    posts: [],
    categories: [],
    loading: false,
    error: null,
};

export const forumSlice = createSlice({
    name: 'forum',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getTopics.pending, (state) => {
                state.loading = true;
            })
            .addCase(getTopics.fulfilled, (state, action) => {
                state.loading = false;
                state.topics = action.payload;
            })
            .addCase(getTopics.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(getTopicDetails.pending, (state) => {
                state.loading = true;
            })
            .addCase(getTopicDetails.fulfilled, (state, action) => {
                state.loading = false;
                state.currentTopic = action.payload.topic;
                state.posts = action.payload.posts;
            })
            .addCase(getTopicDetails.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(createTopic.fulfilled, (state, action) => {
                state.topics.push(action.payload);
            })
            .addCase(deleteTopic.fulfilled, (state, action) => {
                state.topics = state.topics.filter(topic => topic._id !== action.payload);
                state.currentTopic = null;
                state.posts = [];
            })
            .addCase(createPost.fulfilled, (state, action) => {
                state.posts.push(action.payload);
            })
            .addCase(deletePost.fulfilled, (state, action) => {
                state.posts = state.posts.filter(post => post._id !== action.payload);
            })
            .addCase(getCategories.fulfilled, (state, action) => {
                state.categories = action.payload;
            })
            .addCase(createCategory.fulfilled, (state, action) => {
                state.categories.push(action.payload);
            })
            .addCase(deleteCategory.fulfilled, (state, action) => {
                state.categories = state.categories.filter(cat => cat._id !== action.payload);
            });
    },
});

export default forumSlice.reducer;
