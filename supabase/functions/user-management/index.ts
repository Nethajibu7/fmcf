import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2'
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CreateUserRequest {
  email: string
  password: string
  full_name?: string
  role?: string
}

interface DeleteUserRequest {
  userId: string
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // Initialize Supabase client with service role key for admin operations
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    const { action, ...payload } = await req.json()

    console.log(`Processing user management action: ${action}`)

    switch (action) {
      case 'create_user': {
        const { email, password, full_name, role }: CreateUserRequest = payload
        
        console.log(`Creating user with email: ${email}`)

        // Create user in auth
        const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
          email,
          password,
          email_confirm: true, // Auto-confirm email
          user_metadata: {
            full_name: full_name || '',
          }
        })

        if (authError) {
          console.error('Auth user creation error:', authError)
          throw authError
        }

        console.log(`Auth user created with ID: ${authUser.user.id}`)

        // Create or update profile
        const { error: profileError } = await supabaseAdmin
          .from('profiles')
          .upsert({
            id: authUser.user.id,
            email: email,
            full_name: full_name || '',
            role: role || 'user'
          })

        if (profileError) {
          console.error('Profile creation error:', profileError)
          // If profile creation fails, we should clean up the auth user
          await supabaseAdmin.auth.admin.deleteUser(authUser.user.id)
          throw profileError
        }

        console.log(`Profile created successfully for user: ${authUser.user.id}`)

        return new Response(
          JSON.stringify({
            success: true,
            message: 'User created successfully',
            user: {
              id: authUser.user.id,
              email: authUser.user.email,
              full_name: full_name,
              role: role
            }
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200
          }
        )
      }

      case 'delete_user': {
        const { userId }: DeleteUserRequest = payload
        
        console.log(`Deleting user with ID: ${userId}`)

        // Delete from auth (this will cascade delete the profile due to foreign key)
        const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(userId)

        if (deleteError) {
          console.error('User deletion error:', deleteError)
          throw deleteError
        }

        console.log(`User ${userId} deleted successfully`)

        return new Response(
          JSON.stringify({
            success: true,
            message: 'User deleted permanently',
            userId: userId
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200
          }
        )
      }

      case 'list_users': {
        console.log('Fetching all users')

        // Get users from auth with pagination
        const { data: authUsers, error: authError } = await supabaseAdmin.auth.admin.listUsers()

        if (authError) {
          console.error('Error fetching users:', authError)
          throw authError
        }

        // Get corresponding profiles
        const userIds = authUsers.users.map(user => user.id)
        const { data: profiles, error: profileError } = await supabaseAdmin
          .from('profiles')
          .select('*')
          .in('id', userIds)

        if (profileError) {
          console.error('Error fetching profiles:', profileError)
        }

        // Combine auth and profile data
        const users = authUsers.users.map(authUser => {
          const profile = profiles?.find(p => p.id === authUser.id)
          return {
            id: authUser.id,
            email: authUser.email,
            created_at: authUser.created_at,
            last_sign_in_at: authUser.last_sign_in_at,
            full_name: profile?.full_name || '',
            role: profile?.role || 'user'
          }
        })

        return new Response(
          JSON.stringify({
            success: true,
            users: users,
            total: authUsers.users.length
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200
          }
        )
      }

      default:
        return new Response(
          JSON.stringify({ error: 'Invalid action' }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400
          }
        )
    }

  } catch (error) {
    console.error('User management error:', error)
    return new Response(
      JSON.stringify({
        error: error.message || 'Internal server error'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})