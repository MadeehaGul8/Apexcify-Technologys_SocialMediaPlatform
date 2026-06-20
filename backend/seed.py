import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'pulse_backend.settings')
django.setup()

from api.models import User, Post, Comment

def run_seed():
    print("Clearing old data...")
    Comment.objects.all().delete()
    Post.objects.all().delete()
    User.objects.all().delete()

    print("Creating users...")
    admin = User.objects.create_superuser('admin', 'admin@example.com', 'adminpass')
    admin.handle = '@admin'
    admin.save()

    user1 = User.objects.create_user('arivera', 'alex@example.com', 'password123')
    user1.handle = '@arivera'
    user1.avatar = 'https://i.pravatar.cc/150?img=11'
    user1.bio = 'Frontend Developer & UI/UX Enthusiast. Building the future of the web. 🚀'
    user1.save()

    user2 = User.objects.create_user('schen', 'sarah@example.com', 'password123')
    user2.handle = '@schen_design'
    user2.avatar = 'https://i.pravatar.cc/150?img=5'
    user2.save()

    user3 = User.objects.create_user('marcusj', 'marcus@example.com', 'password123')
    user3.handle = '@marcusj'
    user3.avatar = 'https://i.pravatar.cc/150?img=12'
    user3.save()

    print("Creating follow relationships...")
    user1.followers.add(user2)
    user1.followers.add(user3)
    user2.followers.add(user1)

    print("Creating posts...")
    post1 = Post.objects.create(
        user=user2,
        content='Just launched my new portfolio site! Completely built with Vanilla JS and CSS glassmorphism. Let me know what you think! ✨💻',
        image='https://images.unsplash.com/photo-1498050108023-c5249f4df085?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        shares=12,
        mood='happy'
    )
    post1.likes.add(user1)
    post1.likes.add(user3)

    post2 = Post.objects.create(
        user=user3,
        content='Coffee + Code = Perfect Morning. Working on some complex state management today. ☕️',
        shares=3,
        mood='motivated'
    )
    post2.likes.add(user2)

    print("Creating comments...")
    Comment.objects.create(
        post=post1,
        user=user1,
        content='Looks amazing! Love the blur effects.'
    )

    print("Seeding complete!")

if __name__ == '__main__':
    run_seed()
