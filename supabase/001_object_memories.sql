create extension if not exists vector;

create table if not exists object_memories (
    id uuid primary key default gen_random_uuid(),
    object_english text not null,
    word text not null,
    phonetic text,
    language text not null default 'French',
    embedding vector(768),
    created_at timestampz default now()
);

create index if not exists object_memories_embedding_idx on object_memories using ivfflat (embedding_vector_cosine_ops);