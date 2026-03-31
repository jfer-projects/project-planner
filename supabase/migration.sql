-- Profiles (extends auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text not null,
  avatar_bg text not null default '#EEEDFE',
  avatar_color text not null default '#3C3489',
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "Users can view all profiles" on public.profiles for select using (auth.role() = 'authenticated');
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  color text not null default '#0F6E56',
  status text not null default 'Active' check (status in ('Active','Planning','Completed')),
  due date,
  description text,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.projects enable row level security;

create table public.project_members (
  project_id uuid references public.projects(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  primary key (project_id, user_id)
);
alter table public.project_members enable row level security;

create policy "Project members can view" on public.projects
  for select using (
    exists (select 1 from public.project_members where project_id = id and user_id = auth.uid())
  );
create policy "Project owner can insert" on public.projects
  for insert with check (auth.uid() = owner_id);
create policy "Project owner can update" on public.projects
  for update using (auth.uid() = owner_id);
create policy "Project owner can delete" on public.projects
  for delete using (auth.uid() = owner_id);

create policy "Members can view membership" on public.project_members
  for select using (
    exists (select 1 from public.project_members pm2 where pm2.project_id = project_id and pm2.user_id = auth.uid())
  );
create policy "Owner can manage members" on public.project_members
  for all using (
    exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
  );

create table public.sections (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.sections enable row level security;
create policy "Project members can view sections" on public.sections
  for select using (
    exists (select 1 from public.project_members where project_id = sections.project_id and user_id = auth.uid())
  );
create policy "Project members can manage sections" on public.sections
  for all using (
    exists (select 1 from public.project_members where project_id = sections.project_id and user_id = auth.uid())
  );

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  done boolean not null default false,
  due date,
  priority text check (priority in ('High','Medium','Low')),
  notes text,
  project_id uuid references public.projects(id) on delete cascade,
  section_id uuid references public.sections(id) on delete set null,
  assignee_id uuid references public.profiles(id) on delete set null,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.tasks enable row level security;
create policy "Task visible to project members or owner" on public.tasks
  for select using (
    auth.uid() = owner_id
    or (project_id is not null and exists (
      select 1 from public.project_members where project_id = tasks.project_id and user_id = auth.uid()
    ))
  );
create policy "Task insert by authenticated" on public.tasks
  for insert with check (auth.uid() = owner_id);
create policy "Task update by project members or owner" on public.tasks
  for update using (
    auth.uid() = owner_id
    or (project_id is not null and exists (
      select 1 from public.project_members pm where pm.project_id = tasks.project_id and pm.user_id = auth.uid()
    ))
  );
create policy "Task delete by owner" on public.tasks
  for delete using (auth.uid() = owner_id);

create table public.subtasks (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  title text not null,
  done boolean not null default false,
  due date,
  created_at timestamptz not null default now()
);
alter table public.subtasks enable row level security;
create policy "Subtask visible if parent task visible" on public.subtasks
  for select using (
    exists (select 1 from public.tasks t where t.id = task_id and (
      t.owner_id = auth.uid()
      or (t.project_id is not null and exists (
        select 1 from public.project_members pm where pm.project_id = t.project_id and pm.user_id = auth.uid()
      ))
    ))
  );
create policy "Subtask insert if parent task visible" on public.subtasks
  for insert with check (
    exists (select 1 from public.tasks t where t.id = task_id and (
      t.owner_id = auth.uid()
      or (t.project_id is not null and exists (
        select 1 from public.project_members pm where pm.project_id = t.project_id and pm.user_id = auth.uid()
      ))
    ))
  );
create policy "Subtask update if parent task visible" on public.subtasks
  for update using (
    exists (select 1 from public.tasks t where t.id = task_id and (
      t.owner_id = auth.uid()
      or (t.project_id is not null and exists (
        select 1 from public.project_members pm where pm.project_id = t.project_id and pm.user_id = auth.uid()
      ))
    ))
  );
create policy "Subtask delete if parent task visible" on public.subtasks
  for delete using (
    exists (select 1 from public.tasks t where t.id = task_id and (
      t.owner_id = auth.uid()
      or (t.project_id is not null and exists (
        select 1 from public.project_members pm where pm.project_id = t.project_id and pm.user_id = auth.uid()
      ))
    ))
  );

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger set_projects_updated_at before update on public.projects
  for each row execute procedure public.set_updated_at();
create trigger set_tasks_updated_at before update on public.tasks
  for each row execute procedure public.set_updated_at();
