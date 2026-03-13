require 'sinatra' # sinatra makes for a decent low overhead site hoster

# honestly you don't even NEED this, you can just open the html in a browser lol
# but hosting it lets you use this with steam overlay. you USED to be able to access a file:/// URL, but not anymore since some version...
# or you could just access it through a github url, but i wouldn't recommend it because that means your local data is bound to an online site and that's kinda weird

set :public_folder, File.join(__dir__, 'site')

get '/' do
	send_file File.join(settings.public_folder, 'scrolls.html')
end